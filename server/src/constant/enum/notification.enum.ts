export enum NotificationType {
  BOOKING = 'BOOKING',
  JOB = 'JOB',
  PAYMENT = 'PAYMENT',
  SYSTEM = 'SYSTEM',
  REVIEW = 'REVIEW',
  REMINDER = 'REMINDER',
  MESSAGE = 'MESSAGE',
}

export enum NotificationChannel {
  IN_APP = 'IN_APP',
  EMAIL = 'EMAIL',
  SMS = 'SMS',
  PUSH = 'PUSH',
  WHATSAPP = 'WHATSAPP',
}

export enum ReviewStatus {
  PENDING = 'PENDING',
  PUBLISHED = 'PUBLISHED',
  HIDDEN = 'HIDDEN',
  FLAGGED = 'FLAGGED',
}
