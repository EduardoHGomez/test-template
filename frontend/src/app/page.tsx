'use client'

import { useState } from 'react'

export default function Home() {
  const [inputForm, setInputForm] = useState('')
  const [isLoadingChat, setIsLoadingChat] = useState(false)
  const [userMessages, setUserMessages] = useState<Array<{ message: string }>>([])
  const [systemMessages, setSystemMessages] = useState<Array<{ message: string }>>([])

  const handleSendMessage = async () => {
    if (!inputForm.trim() || isLoadingChat) return

    const newUserMessage = { message: inputForm }
    setUserMessages([...userMessages, newUserMessage])
    setInputForm('')
    setIsLoadingChat(true)

    try {
      const response = await fetch(process.env.NEXT_PUBLIC_API_URL + '/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: inputForm,
          userMessages: [...userMessages, newUserMessage],
          systemMessages: systemMessages
        }),
      })

      const data = await response.json()
      setSystemMessages([...systemMessages, { message: data.response }])
    } catch (error) {
      console.error('Error sending message:', error)
      setSystemMessages([...systemMessages, { message: 'Error: Failed to get response' }])
    } finally {
      setIsLoadingChat(false)
    }
  }

  return (
    <main style={{
      display: 'flex',
      flexDirection: 'column',
      height: '100vh',
      maxWidth: '800px',
      margin: '0 auto',
      padding: '20px',
      backgroundColor: '#ffffff'
    }}>
      <h1 style={{
        textAlign: 'center',
        marginBottom: '20px',
        color: '#1a1a1a',
        fontWeight: '600'
      }}>Chat</h1>

      {/* Messages container */}
      <div style={{
        flex: 1,
        overflowY: 'auto',
        marginBottom: '20px',
        border: '1px solid #e0e0e0',
        borderRadius: '12px',
        padding: '20px',
        backgroundColor: '#fafafa'
      }}>
        {userMessages.map((msg, index) => (
          <div key={`chat-${index}`}>
            <div style={{
              marginBottom: '16px',
              padding: '12px 16px',
              backgroundColor: '#f0f0f0',
              color: '#1a1a1a',
              borderRadius: '12px',
              marginLeft: 'auto',
              maxWidth: '80%',
              textAlign: 'right',
              border: '1px solid #e0e0e0'
            }}>
              <div style={{ fontSize: '12px', color: '#666', marginBottom: '4px' }}>You</div>
              {msg.message}
            </div>
            {systemMessages[index] && (
              <div style={{
                marginBottom: '16px',
                padding: '12px 16px',
                backgroundColor: '#ffffff',
                color: '#1a1a1a',
                borderRadius: '12px',
                maxWidth: '80%',
                border: '1px solid #e0e0e0'
              }}>
                <div style={{ fontSize: '12px', color: '#666', marginBottom: '4px' }}>AI</div>
                {systemMessages[index].message}
              </div>
            )}
          </div>
        ))}

        {isLoadingChat && (
          <div style={{
            marginBottom: '16px',
            padding: '12px 16px',
            backgroundColor: '#ffffff',
            borderRadius: '12px',
            maxWidth: '80%',
            fontStyle: 'italic',
            color: '#999',
            border: '1px solid #e0e0e0'
          }}>
            AI is thinking...
          </div>
        )}
      </div>

      {/* Input form */}
      <div style={{ display: 'flex', gap: '10px' }}>
        <input
          type="text"
          value={inputForm}
          onChange={(e) => setInputForm(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
          placeholder="Type your message..."
          disabled={isLoadingChat}
          style={{
            flex: 1,
            padding: '12px 16px',
            borderRadius: '12px',
            border: '1px solid #d0d0d0',
            fontSize: '16px',
            backgroundColor: '#ffffff',
            color: '#1a1a1a',
            outline: 'none'
          }}
        />
        <button
          onClick={handleSendMessage}
          disabled={isLoadingChat || !inputForm.trim()}
          style={{
            padding: '12px 24px',
            borderRadius: '12px',
            border: 'none',
            backgroundColor: isLoadingChat || !inputForm.trim() ? '#e0e0e0' : '#2563eb',
            color: isLoadingChat || !inputForm.trim() ? '#999' : '#ffffff',
            fontSize: '16px',
            cursor: isLoadingChat || !inputForm.trim() ? 'not-allowed' : 'pointer',
            fontWeight: '500',
            transition: 'background-color 0.2s'
          }}
        >
          Send
        </button>
      </div>
    </main>
  )
}
