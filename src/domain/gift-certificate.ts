import { z } from "zod";

export type GiftCertificateSnapshot = Readonly<{
  balanceMinor: number;
  currency: "UAH";
  expiresAt: Date;
  partialUseAllowed: boolean;
  status: "ACTIVE" | "REDEEMED" | "EXPIRED" | "CANCELLED";
  version: number;
}>;

export function redeemGiftCertificate(
  certificate: GiftCertificateSnapshot,
  requestedMinor: number,
  now: Date,
  expectedVersion: number,
): GiftCertificateSnapshot {
  const requested = z.number().int().positive().safe().parse(requestedMinor);
  if (certificate.version !== expectedVersion) throw new Error("CERTIFICATE_VERSION_CONFLICT");
  if (certificate.status !== "ACTIVE") throw new Error("CERTIFICATE_NOT_ACTIVE");
  if (certificate.expiresAt.getTime() <= now.getTime()) throw new Error("CERTIFICATE_EXPIRED");
  if (requested > certificate.balanceMinor) throw new Error("CERTIFICATE_BALANCE_EXCEEDED");
  if (!certificate.partialUseAllowed && requested !== certificate.balanceMinor) {
    throw new Error("CERTIFICATE_PARTIAL_USE_NOT_ALLOWED");
  }
  const balanceMinor = certificate.balanceMinor - requested;
  return {
    ...certificate,
    balanceMinor,
    status: balanceMinor === 0 ? "REDEEMED" : "ACTIVE",
    version: certificate.version + 1,
  };
}

