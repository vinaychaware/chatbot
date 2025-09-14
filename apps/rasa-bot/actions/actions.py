from typing import Any, Text, Dict, List
import requests
import json
from rasa_sdk import Action, Tracker
from rasa_sdk.executor import CollectingDispatcher
from rasa_sdk.events import SlotSet

# API Base URL - should be configurable via environment
API_BASE_URL = "http://localhost:3001/api"


class ActionTrainingStart(Action):
    def name(self) -> Text:
        return "action_training_start"

    def run(self, dispatcher: CollectingDispatcher,
            tracker: Tracker,
            domain: Dict[Text, Any]) -> List[Dict[Text, Any]]:
        
        module_code = tracker.get_slot("module_code") or "WM101"
        language = tracker.get_slot("language") or "en-IN"
        
        # Call API to start training session
        try:
            response = requests.post(
                f"{API_BASE_URL}/training/session/start",
                json={
                    "moduleCode": f"{module_code}-{language}"
                },
                timeout=10
            )
            
            if response.status_code == 200:
                data = response.json()
                if data.get("success"):
                    session = data["data"]
                    
                    # Send first training item
                    if session.get("items"):
                        first_item = session["items"][0]
                        dispatcher.utter_message(
                            text=f"**{first_item['title']}**\n\n{first_item['contentMD'][:500]}..."
                        )
                        
                        if len(session["items"]) > 1:
                            dispatcher.utter_message(
                                text="Would you like to continue to the next section or take the quiz now?"
                            )
                        elif session.get("quizzes"):
                            dispatcher.utter_message(
                                text="Great! You've completed the learning material. Ready for the quiz?"
                            )
                    
                    return [SlotSet("current_module", module_code)]
                else:
                    dispatcher.utter_message(text="Sorry, I couldn't load the training module. Please try again later.")
            else:
                dispatcher.utter_message(text="There was an error accessing the training content.")
                
        except requests.exceptions.RequestException as e:
            dispatcher.utter_message(text="I'm having trouble connecting to the training system. Please try again.")
        
        return []


class ActionQuizSubmit(Action):
    def name(self) -> Text:
        return "action_quiz_submit"

    def run(self, dispatcher: CollectingDispatcher,
            tracker: Tracker,
            domain: Dict[Text, Any]) -> List[Dict[Text, Any]]:
        
        # For demo, we'll simulate quiz submission
        # In production, this would parse user answers and submit to API
        
        module_code = tracker.get_slot("current_module") or "WM101"
        language = tracker.get_slot("language") or "en-IN"
        
        # Mock answers for demo
        mock_answers = [1, 1, 2]  # Simulated user answers
        
        try:
            # This would require authentication in production
            response = requests.post(
                f"{API_BASE_URL}/training/quiz/submit",
                json={
                    "moduleCode": f"{module_code}-{language}",
                    "answers": mock_answers
                },
                timeout=10
            )
            
            if response.status_code == 200:
                data = response.json()
                if data.get("success"):
                    result = data["data"]
                    score = result["score"]
                    passed = result["passed"]
                    points_earned = result["pointsEarned"]
                    badge_earned = result.get("badgeEarned")
                    
                    if passed:
                        message = f"🎉 Congratulations! You scored {score}% and passed the quiz!\n\n"
                        message += f"Points earned: +{points_earned}\n"
                        
                        if badge_earned:
                            message += f"🏆 New badge earned: {badge_earned}!"
                        
                        dispatcher.utter_message(text=message)
                    else:
                        dispatcher.utter_message(
                            text=f"You scored {score}%. You need 70% to pass. Don't worry, you can try again!"
                        )
                else:
                    dispatcher.utter_message(text="Sorry, there was an error processing your quiz.")
            else:
                dispatcher.utter_message(text="I couldn't submit your quiz right now. Please try again.")
                
        except requests.exceptions.RequestException:
            dispatcher.utter_message(text="I'm having trouble submitting your quiz. Please try again later.")
        
        return []


class ActionRagAnswer(Action):
    def name(self) -> Text:
        return "action_rag_answer"

    def run(self, dispatcher: CollectingDispatcher,
            tracker: Tracker,
            domain: Dict[Text, Any]) -> List[Dict[Text, Any]]:
        
        user_message = tracker.latest_message.get("text", "")
        language = tracker.get_slot("language") or "en-IN"
        ulb_code = tracker.get_slot("ulb_code")
        
        try:
            response = requests.post(
                f"{API_BASE_URL}/rag/answer",
                json={
                    "question": user_message,
                    "locale": language,
                    "ulbCode": ulb_code
                },
                timeout=15
            )
            
            if response.status_code == 200:
                data = response.json()
                if data.get("success"):
                    rag_response = data["data"]
                    answer = rag_response["answer"]
                    citations = rag_response.get("citations", [])
                    
                    message = answer
                    
                    # Add citations if available
                    if citations:
                        message += "\n\n**Sources:**\n"
                        for i, citation in enumerate(citations[:3], 1):
                            message += f"{i}. {citation['title']} ({citation['source']})\n"
                    
                    dispatcher.utter_message(text=message)
                else:
                    dispatcher.utter_message(text="I don't have specific information about that. Can you try asking about waste segregation or composting?")
            else:
                dispatcher.utter_message(text="I'm having trouble finding information right now.")
                
        except requests.exceptions.RequestException:
            dispatcher.utter_message(text="I'm having connectivity issues. Please try again later.")
        
        return []


class ActionUlbRules(Action):
    def name(self) -> Text:
        return "action_ulb_rules"

    def run(self, dispatcher: CollectingDispatcher,
            tracker: Tracker,
            domain: Dict[Text, Any]) -> List[Dict[Text, Any]]:
        
        ulb_code = tracker.get_slot("ulb_code") or "BLR001"  # Default to Bangalore
        language = tracker.get_slot("language") or "en-IN"
        
        try:
            response = requests.get(
                f"{API_BASE_URL}/ulb/rules",
                params={
                    "ulb": ulb_code,
                    "locale": language
                },
                timeout=10
            )
            
            if response.status_code == 200:
                data = response.json()
                if data.get("success"):
                    rules_data = data["data"]
                    rules = rules_data["rules"]
                    
                    message = f"**{rules_data['title']}**\n\n"
                    
                    # Collection timings
                    if "collection_timings" in rules:
                        timings = rules["collection_timings"]
                        message += "🕒 **Collection Timings:**\n"
                        message += f"• Wet waste: {timings.get('wet_waste', 'Not specified')}\n"
                        message += f"• Dry waste: {timings.get('dry_waste', 'Not specified')}\n\n"
                    
                    # Penalties
                    if "penalties" in rules:
                        penalties = rules["penalties"]
                        message += "💰 **Penalties:**\n"
                        message += f"• No segregation: ₹{penalties.get('no_segregation', 0)}\n"
                        message += f"• Littering: ₹{penalties.get('littering', 0)}\n"
                        message += f"• Burning waste: ₹{penalties.get('burning_waste', 0)}\n\n"
                    
                    # Segregation requirements
                    if "segregation_rules" in rules:
                        seg_rules = rules["segregation_rules"]
                        if seg_rules.get("mandatory"):
                            message += "⚠️ **Waste segregation is mandatory**\n"
                            if "color_coding" in seg_rules:
                                colors = seg_rules["color_coding"]
                                message += f"🟢 Green bin: {colors.get('wet', 'wet waste')}\n"
                                message += f"🔵 Blue bin: {colors.get('dry', 'dry waste')}\n"
                                message += f"🔴 Red bin: {colors.get('hazardous', 'hazardous waste')}\n"
                    
                    dispatcher.utter_message(text=message)
                else:
                    dispatcher.utter_message(text="I don't have information about your local ULB rules. Please specify your location.")
            else:
                dispatcher.utter_message(text="I couldn't fetch the local rules right now.")
                
        except requests.exceptions.RequestException:
            dispatcher.utter_message(text="I'm having trouble accessing the local rules database.")
        
        return []


class ActionVisionClassify(Action):
    def name(self) -> Text:
        return "action_vision_classify"

    def run(self, dispatcher: CollectingDispatcher,
            tracker: Tracker,
            domain: Dict[Text, Any]) -> List[Dict[Text, Any]]:
        
        # For demo purposes, we'll simulate image classification
        # In production, this would handle actual image data from the user
        
        language = tracker.get_slot("language") or "en-IN"
        
        dispatcher.utter_message(
            text="I can help you identify waste items from photos! Please upload an image and I'll tell you:\n\n"
                 "• What type of waste it is\n"
                 "• Which bin it should go in\n"
                 "• Proper disposal instructions\n\n"
                 "Currently, I can identify common items like food waste, plastic bottles, electronics, and more."
        )
        
        return []