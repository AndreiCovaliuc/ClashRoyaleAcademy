import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { randomBytes } from 'crypto';
import { Resend } from 'resend';
import { getPasswordResetEmailHtml, getPasswordResetEmailText } from '@/lib/email-templates';

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(request: Request) {
  try {
    const { email } = await request.json();

    if (!email) {
      return NextResponse.json(
        { error: 'Email is required' },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { email },
    });

    // Always return success to prevent email enumeration
    if (!user) {
      return NextResponse.json(
        { message: 'If an account exists, a reset email will be sent' },
        { status: 200 }
      );
    }

    // Generate a secure random token
    const resetToken = randomBytes(32).toString('hex');
    const resetTokenExpiry = new Date(Date.now() + 3600000); // 1 hour

    // Delete any existing reset tokens for this user
    await prisma.verificationToken.deleteMany({
      where: {
        identifier: email,
      },
    });

    // Store the reset token
    await prisma.verificationToken.create({
      data: {
        identifier: email,
        token: resetToken,
        expires: resetTokenExpiry,
      },
    });

    // Generate reset URL
    const resetUrl = `${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/auth/reset-password?token=${resetToken}`;

    // Send password reset email
    try {
      await resend.emails.send({
        from: 'Clash Academy <onboarding@resend.dev>', // Change this to your verified domain
        to: email,
        subject: 'Reset Your Clash Academy Password',
        html: getPasswordResetEmailHtml(resetUrl, email),
        text: getPasswordResetEmailText(resetUrl, email),
      });

      console.log('Password reset email sent to:', email);
    } catch (emailError) {
      console.error('Failed to send email:', emailError);
      // Don't throw error - we still want to return success to prevent email enumeration
    }

    return NextResponse.json(
      { message: 'If an account exists, a reset email will be sent' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Forgot password error:', error);
    return NextResponse.json(
      { error: 'Something went wrong' },
      { status: 500 }
    );
  }
}
