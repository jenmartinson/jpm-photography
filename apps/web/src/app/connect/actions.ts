// apps/web/src/app/connect/actions.ts
'use server'

import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)

// Must be an address on a domain verified in Resend to send to recipients
// other than the Resend account owner. Falls back to the testing sender locally.
const from =
  process.env.CONTACT_FROM_EMAIL || 'JPM Photography <onboarding@resend.dev>'

export type FormState = {
  success: boolean
  message: string
}

export async function sendContactEmail(
  prevState: FormState,
  formData: FormData
): Promise<FormState> {
  const name = formData.get('name') as string
  const email = formData.get('email') as string
  const message = formData.get('message') as string

  if (!name || !email || !message) {
    return { success: false, message: 'Please fill in all required fields.' }
  }

  try {
    const { error } = await resend.emails.send({
      from,
      to: [process.env.CONTACT_EMAIL || 'your-email@example.com'],
      replyTo: email,
      subject: `New Inquiry from ${name}`,
      text: `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`,
    })

    if (error) {
      console.error('Email send error:', error)
      return { success: false, message: 'Something went wrong. Please try again later.' }
    }

    return { success: true, message: 'Thank you for your message. I will get back to you soon!' }
  } catch (error) {
    console.error('Email send error:', error)
    return { success: false, message: 'Something went wrong. Please try again later.' }
  }
}