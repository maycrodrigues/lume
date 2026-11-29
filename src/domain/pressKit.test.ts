import { describe, expect, it } from 'vitest'
import { isPressKitVoucherActive } from './pressKit'

describe('Voucher do Press Kit', () => {
  it('vale até o fim de 05/01/2027 no horário de Brasília', () => {
    expect(isPressKitVoucherActive(new Date('2026-12-15T12:00:00-03:00'))).toBe(true)
    expect(isPressKitVoucherActive(new Date('2027-01-05T23:59:59-03:00'))).toBe(true)
  })

  it('acaba em 06/01/2027, 00h em Brasília (03h em UTC)', () => {
    expect(isPressKitVoucherActive(new Date('2027-01-06T00:00:00-03:00'))).toBe(false)
    expect(isPressKitVoucherActive(new Date('2027-01-06T02:59:59Z'))).toBe(true)
    expect(isPressKitVoucherActive(new Date('2027-01-06T03:00:00Z'))).toBe(false)
    expect(isPressKitVoucherActive(new Date('2027-02-01T10:00:00-03:00'))).toBe(false)
  })
})
