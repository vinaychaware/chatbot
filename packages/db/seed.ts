import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('Seeding database...')

  // Create users
  const adminPassword = await bcrypt.hash('admin123', 10)
  const citizenPassword = await bcrypt.hash('citizen123', 10)

  const admin = await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: {
      name: 'Admin User',
      email: 'admin@example.com',
      password: adminPassword,
      role: 'ADMIN',
      points: 1000,
      locale: 'en-IN'
    }
  })

  const citizen = await prisma.user.upsert({
    where: { email: 'citizen@example.com' },
    update: {},
    create: {
      name: 'Test Citizen',
      email: 'citizen@example.com',
      password: citizenPassword,
      role: 'CITIZEN',
      points: 0,
      locale: 'en-IN'
    }
  })

  // Create badges
  const badges = [
    {
      code: 'SEGREGATION_CHAMP',
      name: 'Segregation Champion',
      description: 'Mastered waste segregation basics',
      icon: '🏆',
      color: '#FFD700',
      minPoints: 100
    },
    {
      code: 'COMPOST_CERT',
      name: 'Compost Certified',
      description: 'Expert in home composting',
      icon: '🌱',
      color: '#32CD32',
      minPoints: 200
    },
    {
      code: 'ECO_WARRIOR',
      name: 'Eco Warrior',
      description: 'Advanced waste management knowledge',
      icon: '🌍',
      color: '#4169E1',
      minPoints: 500
    }
  ]

  for (const badge of badges) {
    await prisma.badge.upsert({
      where: { code: badge.code },
      update: {},
      create: badge
    })
  }

  // Create training modules
  const wm101En = await prisma.trainingModule.upsert({
    where: { code: 'WM101-en-IN' },
    update: {},
    create: {
      code: 'WM101-en-IN',
      title: 'Waste Management Basics',
      description: 'Learn the fundamentals of proper waste segregation and management',
      locale: 'en-IN',
      durationMins: 30,
      order: 1
    }
  })

  const wm101Hi = await prisma.trainingModule.upsert({
    where: { code: 'WM101-hi-IN' },
    update: {},
    create: {
      code: 'WM101-hi-IN',
      title: 'कचरा प्रबंधन की मूल बातें',
      description: 'उचित कचरा पृथक्करण और प्रबंधन की बुनियादी बातें सीखें',
      locale: 'hi-IN',
      durationMins: 30,
      order: 1
    }
  })

  // Create training items for English module
  const trainingItems = [
    {
      moduleId: wm101En.id,
      kind: 'text',
      title: 'Introduction to Waste Segregation',
      contentMD: `# Waste Segregation Basics

Waste segregation is the process of dividing waste into different categories:

## Types of Waste:
- **Wet Waste (Organic):** Food scraps, vegetable peels, fruit waste
- **Dry Waste (Recyclable):** Paper, plastic, glass, metal
- **Hazardous Waste:** Batteries, electronics, chemicals, medicines

## Why Segregate?
- Reduces landfill burden
- Enables recycling and composting
- Prevents soil and water contamination
- Creates employment opportunities

## Color Coding:
- 🟢 **Green Bin:** Wet/Organic waste
- 🔵 **Blue Bin:** Dry/Recyclable waste  
- 🔴 **Red Bin:** Hazardous waste`,
      order: 1
    },
    {
      moduleId: wm101En.id,
      kind: 'video',
      title: 'How to Segregate at Home',
      contentMD: `# Home Segregation Demo

Watch this demonstration of proper waste segregation at home:

[Video: Home Waste Segregation](https://example.com/video/segregation-demo)

## Key Points:
1. Keep separate containers for different waste types
2. Clean containers regularly to avoid odors
3. Compost wet waste in your backyard if possible
4. Store dry waste in a clean, dry place until collection

## Common Mistakes:
- Mixing wet and dry waste
- Not cleaning containers
- Throwing hazardous items in regular bins`,
      order: 2
    }
  ]

  for (const item of trainingItems) {
    await prisma.trainingItem.create({ data: item })
  }

  // Create training quizzes
  const quizzes = [
    {
      moduleId: wm101En.id,
      question: 'Used tea leaves should be disposed in which bin?',
      options: ['Dry Waste Bin', 'Wet Waste Bin', 'Hazardous Waste Bin', 'Regular Dustbin'],
      answerIdx: 1,
      rationale: 'Used tea leaves are organic waste and should go in the wet waste bin for composting.',
      order: 1
    },
    {
      moduleId: wm101En.id,
      question: 'Which of these items belongs in the dry waste category?',
      options: ['Fruit peels', 'Plastic bottle', 'Food leftovers', 'Garden waste'],
      answerIdx: 1,
      rationale: 'Plastic bottles are recyclable and should be disposed in the dry waste bin.',
      order: 2
    },
    {
      moduleId: wm101En.id,
      question: 'Old mobile phones should be disposed as:',
      options: ['Wet waste', 'Dry waste', 'Hazardous waste', 'Can be thrown anywhere'],
      answerIdx: 2,
      rationale: 'Electronic items contain toxic materials and should be disposed as hazardous waste through proper e-waste collection centers.',
      order: 3
    }
  ]

  for (const quiz of quizzes) {
    await prisma.trainingQuiz.create({ data: quiz })
  }

  // Create FAQ chunks with embeddings (stub vectors)
  const stubEmbedding = Array.from({ length: 768 }, () => Math.random())

  const faqChunks = [
    {
      locale: 'en-IN',
      title: 'Waste Segregation Guidelines',
      bodyMD: `# Waste Segregation Guidelines

Proper segregation is essential for effective waste management:

**Wet Waste:** Kitchen scraps, food waste, garden waste, tea/coffee grounds
**Dry Waste:** Paper, cardboard, plastic containers, glass bottles, metal cans
**Hazardous Waste:** Batteries, electronics, medicines, paint, chemicals

Always clean containers before disposal and never mix different types of waste.`,
      embedding: `[${stubEmbedding.join(',')}]`,
      metadata: { source: 'FAQ', category: 'segregation' }
    },
    {
      locale: 'en-IN', 
      title: 'Home Composting Guide',
      bodyMD: `# Home Composting Basics

Turn your wet waste into nutrient-rich compost:

**What to Compost:** Vegetable peels, fruit waste, eggshells, tea bags, coffee grounds
**What NOT to Compost:** Meat, dairy, oils, cooked food with salt

**Steps:**
1. Use a compost bin or pit
2. Layer wet waste with dry leaves
3. Turn the pile weekly
4. Keep moist but not waterlogged
5. Compost ready in 2-3 months`,
      embedding: `[${stubEmbedding.join(',')}]`,
      metadata: { source: 'FAQ', category: 'composting' }
    },
    {
      locale: 'en-IN',
      title: 'Hazardous Waste Disposal',
      bodyMD: `# Hazardous Waste Disposal

Special handling required for toxic items:

**Common Items:** Batteries, electronic devices, CFL bulbs, medicines, paint, pesticides

**Disposal Methods:**
- Use authorized e-waste collection centers
- Return medicines to pharmacies
- Contact municipal corporation for chemical waste
- Never throw in regular bins or drains

**Safety:** Wear gloves when handling, store in original containers, keep away from children.`,
      embedding: `[${stubEmbedding.join(',')}]`,
      metadata: { source: 'FAQ', category: 'hazardous' }
    }
  ]

  for (const chunk of faqChunks) {
    await prisma.faqChunk.create({ data: chunk })
  }

  // Create ULB rules
  await prisma.ulbRule.upsert({
    where: { ulbCode_locale: { ulbCode: 'BLR001', locale: 'en-IN' } },
    update: {},
    create: {
      ulbCode: 'BLR001',
      locale: 'en-IN',
      title: 'Bangalore Waste Management Rules',
      rules: {
        collection_timings: {
          wet_waste: '6:00 AM - 10:00 AM',
          dry_waste: '3:00 PM - 6:00 PM'
        },
        penalties: {
          no_segregation: 500,
          littering: 200,
          burning_waste: 1000
        },
        segregation_rules: {
          mandatory: true,
          bins_required: ['wet', 'dry', 'hazardous'],
          color_coding: {
            wet: 'green',
            dry: 'blue', 
            hazardous: 'red'
          }
        },
        composting: {
          encouraged: true,
          subsidies_available: true,
          training_provided: true
        }
      }
    }
  })

  console.log('Database seeded successfully!')
  console.log('Users created:', { admin: admin.email, citizen: citizen.email })
  console.log('Training modules created:', 2)
  console.log('Badges created:', badges.length)
  console.log('FAQ chunks created:', faqChunks.length)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })