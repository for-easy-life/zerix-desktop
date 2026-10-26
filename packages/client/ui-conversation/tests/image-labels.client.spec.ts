import { describe, expect, it } from 'vitest'
import { makeTranslate } from '@foreasylife/zerix-client-test-runtime'
import { id as commonId } from '@foreasylife/zerix-client-locale/src/locales/id.ts'
import { attachmentErrorText, imageSizeText } from '../src/client/image-labels.ts'
import { en, id } from '../src/client/locales.ts'

const t = makeTranslate(id, commonId)
const enT = makeTranslate(en, commonId)

describe('attachment rejection copy', () => {
  const limits = {
    maxImageBytes: 5 * 1024 * 1024,
    maxImagesPerMessage: 20,
    maxMessageImageBytes: 100 * 1024 * 1024,
    maxImagePixels: 40_000_000,
    maxImageDimension: 2000,
    mediaTypes: ['image/png'] as const,
  }

  it('renders megabytes without a trailing fraction unless one exists', () => {
    expect(imageSizeText(10 * 1024 * 1024)).toBe('10MB')
    expect(imageSizeText(2.5 * 1024 * 1024)).toBe('2.5MB')
  })

  it('maps user-solvable reasons to limit-naming copy', () => {
    expect(attachmentErrorText(t, 'MODEL_DOES_NOT_SUPPORT_IMAGES')).toBe('Model saat ini tidak mendukung gambar; beralih ke model yang mendukung')
    expect(attachmentErrorText(t, 'IMAGE_TOO_MANY_PIXELS')).toBe('Resolusi gambar terlalu tinggi; kompres lalu coba lagi')
    expect(attachmentErrorText(t, 'INVALID_IMAGE')).toBe('Hanya gambar PNG, JPG, WebP, dan GIF yang didukung')
    expect(attachmentErrorText(t, 'IMAGE_TYPE_MISMATCH')).toBe('Hanya gambar PNG, JPG, WebP, dan GIF yang didukung')
    expect(attachmentErrorText(t, 'TOO_MANY_IMAGES', limits)).toBe('Satu pesan dapat memuat hingga 20 gambar')
    expect(attachmentErrorText(t, 'IMAGE_TOO_LARGE', limits)).toBe('Setiap gambar harus lebih kecil dari 5MB')
    expect(attachmentErrorText(t, 'IMAGES_TOO_LARGE', limits)).toBe('Total gambar melebihi 100MB; hapus sebagian lalu coba lagi')
    expect(attachmentErrorText(t, 'IMAGE_DIMENSION_TOO_LARGE', limits)).toBe('Sisi gambar maksimal 2000px; perkecil lalu coba lagi')
    expect(attachmentErrorText(enT, 'TOO_MANY_IMAGES', limits)).toBe('A message can include up to 20 images')
  })

  it('folds unknown reasons and limit reasons without projected limits into the send-failed line', () => {
    expect(attachmentErrorText(t, 'INVALID_IMAGE_BASE64')).toBe('Pengiriman gambar gagal (INVALID_IMAGE_BASE64); tambahkan kembali lalu coba lagi')
    expect(attachmentErrorText(t, 'TOO_MANY_IMAGES')).toBe('Pengiriman gambar gagal (TOO_MANY_IMAGES); tambahkan kembali lalu coba lagi')
    expect(attachmentErrorText(t, 'IMAGE_TOO_LARGE')).toBe('Pengiriman gambar gagal (IMAGE_TOO_LARGE); tambahkan kembali lalu coba lagi')
    expect(attachmentErrorText(t, 'IMAGES_TOO_LARGE')).toBe('Pengiriman gambar gagal (IMAGES_TOO_LARGE); tambahkan kembali lalu coba lagi')
    expect(attachmentErrorText(t, 'IMAGE_DIMENSION_TOO_LARGE')).toBe('Pengiriman gambar gagal (IMAGE_DIMENSION_TOO_LARGE); tambahkan kembali lalu coba lagi')
  })
})
