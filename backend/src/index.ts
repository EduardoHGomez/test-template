import { Prisma, PrismaClient } from '@prisma/client'
import express, { Express, Request, Response } from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import OpenAI from 'openai'

dotenv.config()

const prisma = new PrismaClient()
const app: Express = express()
const port = process.env.PORT || 3000

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
})

app.use(cors())
app.use(express.json())

app.get('/', (req: Request, res: Response) => {
  res.send('API IS WORKING')
})

app.get('/users', async (req: Request, res: Response) => {
  const users = await prisma.user.findMany()
  res.json(users)
})

app.get('/users/:id', async (req: Request, res: Response) => {
  const { id } = req.params
  const user = await prisma.user.findUnique({
    where: {
      id: Number(id)
    }
  })
  res.json(user)
})

app.post('/api/chat', async (req: Request, res: Response) => {
  try {
    const { message, userMessages, systemMessages } = req.body

    // Build messages array for OpenAI with conversation history
    const messages: Array<{ role: 'user' | 'assistant' | 'system'; content: string }> = []

    // Add system prompt
    messages.push({
      role: 'system',
      content: 'You are a helpful assistant.'
    })

    // Add conversation history
    for (let i = 0; i < Math.max(userMessages.length - 1, systemMessages.length); i++) {
      if (userMessages[i]) {
        messages.push({
          role: 'user',
          content: userMessages[i].message
        })
      }
      if (systemMessages[i]) {
        messages.push({
          role: 'assistant',
          content: systemMessages[i].message
        })
      }
    }

    // Add the current message
    messages.push({
      role: 'user',
      content: message
    })

    const response = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: messages,
    })

    const aiResponse = response.choices[0].message.content

    res.json({ response: aiResponse })
  } catch (error) {
    console.error('Error calling OpenAI:', error)
    res.status(500).json({ response: 'Error: Failed to get response from AI' })
  }
})




app.listen(port, () => {
  console.log(`[server]: Server is running at http://localhost:${port}`)
})
