import dotenv from 'dotenv'
import express from 'express'
import cors from 'cors'
import path from 'path'
import { fileURLToPath } from 'url'
import { GoogleGenAI } from '@google/genai'

dotenv.config()

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const app = express()

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY })

const GEMINI_MODEL = 'gemini-2.5-flash'

app.use(cors())
app.use(express.json())

app.use(express.static(path.join(__dirname, 'public')))

app.post('/api/chat', async (req, res) => {
  const { conversation } = req.body;

  try {
    if (!Array.isArray(conversation)) throw new Error('Message must be in array')

    // Build conversation history in the correct format
    const contents = conversation.map(msg => ({
      role: msg.role,
      parts: [{ text: msg.text }]
    }))

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents,
      config: {
        temperature: 0.9,
        systemInstruction: "Jawab hanya menggunakan bahasa indonesia"
      }
    })

    // Handle different response formats
    const result = response.text || response.response?.text() || JSON.stringify(response)
    res.status(200).json({result})
  } catch (e) {
    res.status(500).json({message: e.message})
  }
})

const PORT = process.env.APP_PORT || 3000
app.listen(PORT, () => console.log(`server ready on http://localhost:${PORT}`))
