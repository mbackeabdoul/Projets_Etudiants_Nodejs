import nodemailer, { type Transporter } from 'nodemailer'
import { env } from '../../config/env.js'
import { logger } from '../../config/logger.js'

export interface MailRecipient {
  name: string
  email: string
}

export interface EnrollmentDecisionMail {
  courseId: string
  courseTitle: string
  status: 'approved' | 'rejected'
}

export interface IMailService {
  sendEmailVerification(user: MailRecipient, token: string): Promise<void>
  sendPasswordReset(user: MailRecipient, token: string): Promise<void>
  sendEnrollmentDecision(user: MailRecipient, input: EnrollmentDecisionMail): Promise<void>
}

function enrollmentMailContent(user: MailRecipient, input: EnrollmentDecisionMail) {
  const link = `${env.FRONTEND_URL}/cours/${input.courseId}`

  if (input.status === 'approved') {
    return {
      subject: `Votre inscription à « ${input.courseTitle} » est acceptée`,
      text: `Bonjour ${user.name}, le professeur a accepté votre inscription au cours « ${input.courseTitle} ». Tous les modules sont maintenant ouverts : ${link}`,
      html: `<p>Bonjour <strong>${escapeHtml(user.name)}</strong>,</p><p>Le professeur a accepté votre inscription au cours <strong>« ${escapeHtml(input.courseTitle)} »</strong>. Tous les modules sont maintenant ouverts.</p><p><a href="${link}">Ouvrir le cours</a></p>`,
    }
  }

  return {
    subject: `Votre demande d'inscription à « ${input.courseTitle} »`,
    text: `Bonjour ${user.name}, votre demande d'inscription au cours « ${input.courseTitle} » n'a pas été acceptée. Vous pouvez refaire une demande depuis la page du cours : ${link}`,
    html: `<p>Bonjour <strong>${escapeHtml(user.name)}</strong>,</p><p>Votre demande d'inscription au cours <strong>« ${escapeHtml(input.courseTitle)} »</strong> n'a pas été acceptée.</p><p>Vous pouvez refaire une demande depuis <a href="${link}">la page du cours</a>.</p>`,
  }
}

export class LogMailService implements IMailService {
  async sendEmailVerification(user: MailRecipient, token: string): Promise<void> {
    const link = `${env.FRONTEND_URL}/verify-email?token=${encodeURIComponent(token)}`
    logger.info({ email: user.email, link }, '[MAIL LOG] Vérification de l’adresse email')
  }

  async sendPasswordReset(user: MailRecipient, token: string): Promise<void> {
    const link = `${env.FRONTEND_URL}/reset-password?token=${encodeURIComponent(token)}`
    logger.info({ email: user.email, link }, '[MAIL LOG] Réinitialisation du mot de passe')
  }

  async sendEnrollmentDecision(user: MailRecipient, input: EnrollmentDecisionMail): Promise<void> {
    const content = enrollmentMailContent(user, input)
    logger.info(
      { email: user.email, subject: content.subject, text: content.text },
      '[MAIL LOG] Décision sur une inscription',
    )
  }
}

export class SmtpMailService implements IMailService {
  private readonly transporter: Transporter

  constructor() {
    this.transporter = nodemailer.createTransport({
      host: env.MAIL_HOST,
      port: env.MAIL_PORT,
      secure: env.MAIL_SECURE,
      ...(env.MAIL_USER
        ? { auth: { user: env.MAIL_USER, pass: env.MAIL_PASSWORD ?? '' } }
        : {}),
    })
  }

  async sendEmailVerification(user: MailRecipient, token: string): Promise<void> {
    const link = `${env.FRONTEND_URL}/verify-email?token=${encodeURIComponent(token)}`
    await this.transporter.sendMail({
      from: env.MAIL_FROM,
      to: user.email,
      subject: 'Vérifiez votre adresse email',
      text: `Bonjour ${user.name}, vérifiez votre adresse : ${link}`,
      html: `<p>Bonjour <strong>${escapeHtml(user.name)}</strong>,</p><p><a href="${link}">Vérifier mon adresse</a></p>`,
    })
  }

  async sendPasswordReset(user: MailRecipient, token: string): Promise<void> {
    const link = `${env.FRONTEND_URL}/reset-password?token=${encodeURIComponent(token)}`
    await this.transporter.sendMail({
      from: env.MAIL_FROM,
      to: user.email,
      subject: 'Réinitialisez votre mot de passe',
      text: `Bonjour ${user.name}, réinitialisez votre mot de passe : ${link}`,
      html: `<p>Bonjour <strong>${escapeHtml(user.name)}</strong>,</p><p><a href="${link}">Réinitialiser mon mot de passe</a></p>`,
    })
  }

  async sendEnrollmentDecision(user: MailRecipient, input: EnrollmentDecisionMail): Promise<void> {
    const content = enrollmentMailContent(user, input)
    await this.transporter.sendMail({
      from: env.MAIL_FROM,
      to: user.email,
      subject: content.subject,
      text: content.text,
      html: content.html,
    })
  }
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#039;',
    }
    return entities[character] ?? character
  })
}

export function createMailService(): IMailService {
  return env.MAIL_DRIVER === 'smtp' ? new SmtpMailService() : new LogMailService()
}