'use client'

import { useState, useEffect } from 'react'
import { Chat } from '@wm/ui'
import { Card, CardContent, CardHeader, CardTitle } from '@wm/ui'
import axios from 'axios'
import { Camera, Globe } from 'lucide-react'

interface Message {
  id: string
  text: string
  sender: 'user' | 'bot'
  timestamp: Date
  type?: 'text' | 'image' | 'audio'
  metadata?: any
}

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [selectedLanguage, setSelectedLanguage] = useState('en-IN')

  useEffect(() => {
    // Add welcome message
    const welcomeMessage: Message = {
      id: '1',
      text: `Welcome to Smart Waste Management! 🌱

I can help you with:
• Learning waste segregation basics
• Home composting techniques  
• Identifying waste types from photos
• Understanding local disposal rules
• Taking quizzes to test your knowledge

How can I help you today?`,
      sender: 'bot',
      timestamp: new Date()
    }
    setMessages([welcomeMessage])
  }, [])

  const handleSendMessage = async (message: string) => {
    const userMessage: Message = {
      id: Date.now().toString(),
      text: message,
      sender: 'user',
      timestamp: new Date()
    }

    setMessages(prev => [...prev, userMessage])
    setIsLoading(true)

    try {
      // Send message to Rasa via API proxy
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/api/chat/rasa`,
        {
          message,
          sender: 'user', // In production, use actual user ID
          locale: selectedLanguage
        }
      )

      const botResponses = response.data.data || []
      
      for (const botResponse of botResponses) {
        const botMessage: Message = {
          id: Date.now().toString() + Math.random(),
          text: botResponse.text,
          sender: 'bot',
          timestamp: new Date(),
          metadata: botResponse.buttons || botResponse.attachment
        }
        
        setMessages(prev => [...prev, botMessage])
      }

    } catch (error) {
      console.error('Chat error:', error)
      const errorMessage: Message = {
        id: Date.now().toString(),
        text: 'Sorry, I encountered an error. Please try again.',
        sender: 'bot',
        timestamp: new Date()
      }
      setMessages(prev => [...prev, errorMessage])
    } finally {
      setIsLoading(false)
    }
  }

  const handleSendImage = async (file: File) => {
    // Convert image to base64
    const reader = new FileReader()
    reader.onload = async (e) => {
      const base64 = e.target?.result as string
      
      const userMessage: Message = {
        id: Date.now().toString(),
        text: '📸 [Image uploaded]',
        sender: 'user',
        timestamp: new Date(),
        type: 'image'
      }

      setMessages(prev => [...prev, userMessage])
      setIsLoading(true)

      try {
        // Classify image
        const response = await axios.post(
          `${process.env.NEXT_PUBLIC_API_URL}/api/vision/classify`,
          {
            image: base64,
            locale: selectedLanguage
          }
        )

        const classification = response.data.data
        
        const botMessage: Message = {
          id: Date.now().toString(),
          text: `I can see this is **${classification.label}** (${Math.round(classification.confidence * 100)}% confidence).

**Category:** ${classification.class.toUpperCase()} waste

**Disposal Instructions:**
${classification.disposal}

Would you like to learn more about ${classification.class} waste management?`,
          sender: 'bot',
          timestamp: new Date()
        }
        
        setMessages(prev => [...prev, botMessage])

      } catch (error) {
        console.error('Image classification error:', error)
        const errorMessage: Message = {
          id: Date.now().toString(),
          text: 'Sorry, I had trouble analyzing that image. Please try again.',
          sender: 'bot',
          timestamp: new Date()
        }
        setMessages(prev => [...prev, errorMessage])
      } finally {
        setIsLoading(false)
      }
    }
    reader.readAsDataURL(file)
  }

  const languages = [
    { code: 'en-IN', name: 'English' },
    { code: 'hi-IN', name: 'हिंदी' },
    { code: 'te-IN', name: 'తెలుగు' },
    { code: 'ta-IN', name: 'தமிழ்' }
  ]

  return (
    <div className="max-w-4xl mx-auto">
      <div className="grid lg:grid-cols-4 gap-6">
        {/* Sidebar */}
        <div className="lg:col-span-1">
          <Card className="mb-4">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Globe className="h-5 w-5" />
                Language
              </CardTitle>
            </CardHeader>
            <CardContent>
              <select
                value={selectedLanguage}
                onChange={(e) => setSelectedLanguage(e.target.value)}
                className="w-full p-2 border border-gray-300 rounded-lg"
              >
                {languages.map(lang => (
                  <option key={lang.code} value={lang.code}>
                    {lang.name}
                  </option>
                ))}
              </select>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <button
                onClick={() => handleSendMessage('How do I segregate waste?')}
                className="w-full text-left p-2 text-sm bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors"
              >
                Learn segregation basics
              </button>
              <button
                onClick={() => handleSendMessage('Start composting quiz')}
                className="w-full text-left p-2 text-sm bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors"
              >
                Take a quiz
              </button>
              <button
                onClick={() => handleSendMessage('Show my progress')}
                className="w-full text-left p-2 text-sm bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors"
              >
                View my progress
              </button>
            </CardContent>
          </Card>
        </div>

        {/* Chat Interface */}
        <div className="lg:col-span-3">
          <Card className="h-[600px] flex flex-col">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Camera className="h-5 w-5" />
                Waste Management Assistant
              </CardTitle>
            </CardHeader>
            <CardContent className="flex-1 p-0">
              <Chat
                messages={messages}
                onSendMessage={handleSendMessage}
                onSendImage={handleSendImage}
                isLoading={isLoading}
                placeholder="Ask me about waste management..."
                className="h-full"
              />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}