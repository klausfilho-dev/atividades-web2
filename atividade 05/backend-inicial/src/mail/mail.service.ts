import { Injectable } from '@nestjs/common';
import { Resend } from 'resend';

@Injectable()
export class MailService {
  private client?: Resend;

  // Cliente criado sob demanda: sem a chave, apenas avisa no console.
  private get resend(): Resend | null {
    if (!process.env.RESEND_API_KEY) return null;
    if (!this.client) this.client = new Resend(process.env.RESEND_API_KEY);
    return this.client;
  }

  async tarefaCriada(para: string, titulo: string): Promise<void> {
    if (!this.resend) {
      console.warn('RESEND_API_KEY ausente: e-mail não enviado.');
      return;
    }

    const { error } = await this.resend.emails.send({
      from: process.env.MAIL_FROM || 'Tarefas <onboarding@resend.dev>',
      to: para,
      subject: 'Nova tarefa criada',
      html: `<p>Sua tarefa <b>${escapar(titulo)}</b> foi criada.</p>`,
    });
    if (error) throw new Error(error.message);
  }
}

// Evita que um título com HTML seja interpretado no corpo do e-mail.
function escapar(texto: string): string {
  return texto
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
