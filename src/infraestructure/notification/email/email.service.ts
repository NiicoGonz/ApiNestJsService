import { Injectable } from '@nestjs/common';
import { SESClient, SendEmailCommand } from '@aws-sdk/client-ses';

@Injectable()
export class EmailService {
  private sesClient: SESClient;

  constructor() {
    const accessKeyId = process.env.AWS_SES_ACCESS_KEY_ID;
    const secretAccessKey = process.env.AWS_SES_SECRET_ACCESS_KEY;
    const fromEmail = process.env.FROM_EMAIL;

    if (!accessKeyId || !secretAccessKey) {
      throw new Error('AWS credentials not configured');
    }

    if (!fromEmail) {
      throw new Error('FROM_EMAIL environment variable not configured');
    }

    this.sesClient = new SESClient({
      region: process.env.AWS_REGION || 'us-east-1',
      credentials: {
        accessKeyId,
        secretAccessKey,
      },
    });
  }

  async sendPasswordResetEmail(email: string, resetToken: string) {
    const frontendUrl = process.env.FRONTEND_URL;
    const fromEmail = process.env.FROM_EMAIL;

    if (!frontendUrl) {
      throw new Error('FRONTEND_URL environment variable not configured');
    }

    const resetUrl = `${frontendUrl}/reset-password?token=${resetToken}`;

    const htmlTemplate = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>Recuperación de Contraseña</h2>
        <p>Has solicitado restablecer tu contraseña.</p>
        <p>Haz clic en el siguiente enlace para crear una nueva contraseña:</p>
        <a href="${resetUrl}" style="background-color: #007bff; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">
          Restablecer Contraseña
        </a>
        <p>Este enlace expirará en 1 hora.</p>
        <p>Si no solicitaste este cambio, puedes ignorar este email.</p>
      </div>
    `;

    const params = {
      Source: fromEmail,
      Destination: {
        ToAddresses: [email],
      },
      Message: {
        Subject: {
          Data: 'Recuperación de Contraseña',
          Charset: 'UTF-8',
        },
        Body: {
          Html: {
            Data: htmlTemplate,
            Charset: 'UTF-8',
          },
          Text: {
            Data: `Recuperación de Contraseña\n\nHas solicitado restablecer tu contraseña.\nVisita el siguiente enlace: ${resetUrl}\n\nEste enlace expirará en 1 hora.`,
            Charset: 'UTF-8',
          },
        },
      },
    };

    try {
      const command = new SendEmailCommand(params);
      await this.sesClient.send(command);
      return { success: true };
    } catch (error) {
      throw new Error(`Failed to send email: ${error.message}`);
    }
  }
}
