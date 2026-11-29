/**
 * Press Kit da inauguração: o QR Code do kit leva à página /press-kit, que oferece um voucher
 * (um procedimento na LUME) até 05/01/2027. A partir de 06/01/2027 a página mostra só o contato.
 */

/** Último dia do voucher, no horário de Brasília. */
export const PRESS_KIT_VOUCHER_LAST_DAY = '2027-01-05'

/** Fim do voucher: 06/01/2027, 00h em Brasília (UTC−3, sem horário de verão). */
export const PRESS_KIT_VOUCHER_ENDS_AT = new Date('2027-01-06T00:00:00-03:00')

export const isPressKitVoucherActive = (now: Date) => now.getTime() < PRESS_KIT_VOUCHER_ENDS_AT.getTime()
