"use client";

import Image from "next/image";
import { QRCodeSVG } from "qrcode.react";
import { signOut } from "next-auth/react";
import { useUser } from "@/hooks/useUser";
import { isVipMode } from "@/constant/config";

const EMBERS = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  left: `${5 + i * 5.3}%`,
  bottom: `${3 + (i % 6) * 6}%`,
  color: i % 3 === 0 ? "#675033" : i % 3 === 1 ? "#FDF8CD" : "#466269",
  dur: `${3.2 + (i % 5) * 0.8}s`,
  delay: `${(i * 0.5) % 4}s`,
  size: i % 4 === 0 ? 3 : 2,
}));

const QR_URL = "http://mokshansut.com/";

export default function PublicHome() {
  const { user } = useUser();

  return (
    <section
      className="font-rumble-brave relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden"
      style={{ background: "#110b06" }}
    >
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background: `
            radial-gradient(ellipse 80% 45% at 50% 0%, rgba(103,80,51,0.18) 0%, transparent 60%),
            radial-gradient(ellipse 60% 40% at 50% 100%, rgba(51,28,29,0.25) 0%, transparent 55%),
            radial-gradient(ellipse 100% 90% at 50% 50%, #110b06 45%, #0c0804 100%)
          `,
        }}
      />

      <div
        className="pointer-events-none absolute inset-0 opacity-[0.038]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
          backgroundSize: "180px 180px",
        }}
      />

      {EMBERS.map((e) => (
        <span
          key={e.id}
          className="ember-float pointer-events-none absolute rounded-full"
          style={{
            left: e.left,
            bottom: e.bottom,
            width: e.size,
            height: e.size,
            background: e.color,
            animationDuration: e.dur,
            animationDelay: e.delay,
          }}
        />
      ))}

      <div className="login-card-anim relative z-10 flex w-full flex-col items-center gap-0 px-4">
        { !isVipMode && (
        <Image
          src="/moksha-non-vip.png"
          alt="Moksha 2026"
          width={1469}
          height={651}
          className="w-[85vw] max-w-[480px] object-contain opacity-95"
          style={{
            filter:
              "drop-shadow(0 0 40px rgba(103,80,51,0.6)) drop-shadow(0 4px 16px rgba(0,0,0,0.8))",
          }}
          priority
        />
        )}
        { isVipMode && (
         <Image
          src="/moksha_logo_hero.png"
          alt="Moksha 2026"
          width={1469}
          height={651}
          className="w-[85vw] max-w-[480px] object-contain opacity-95"
          style={{
            filter:
              "drop-shadow(0 0 40px rgba(103,80,51,0.6)) drop-shadow(0 4px 16px rgba(0,0,0,0.8))",
          }}
          priority
        />
        )}

        <div className="mt-6 flex w-full max-w-[340px] items-center gap-3 sm:max-w-[380px]">
          <div
            className="h-px flex-1"
            style={{
              background:
                "linear-gradient(90deg, transparent, rgba(103,80,51,0.6), rgba(253,248,205,0.2), rgba(103,80,51,0.6), transparent)",
            }}
          />
          <div
            className="h-2 w-2 shrink-0 rotate-45"
            style={{ background: "linear-gradient(135deg, #675033, #FDF8CD)" }}
          />
          <div
            className="h-px flex-1"
            style={{
              background:
                "linear-gradient(90deg, transparent, rgba(103,80,51,0.6), rgba(253,248,205,0.2), rgba(103,80,51,0.6), transparent)",
            }}
          />
        </div>

        <div className="mt-8 w-full max-w-[340px] sm:max-w-[380px]">
          <div
            className="relative p-px"
            style={{
              background:
                "linear-gradient(145deg, rgba(103,80,51,0.8) 0%, rgba(253,248,205,0.15) 35%, rgba(70,98,105,0.4) 65%, rgba(103,80,51,0.7) 100%)",
              clipPath:
                "polygon(0 0, calc(100% - 22px) 0, 100% 22px, 100% 100%, 22px 100%, 0 calc(100% - 22px))",
            }}
          >
            <div
              className="relative flex flex-col items-center gap-5 px-8 py-8"
              style={{
                background:
                  "linear-gradient(155deg, #1e1108 0%, #160d07 55%, #120c06 100%)",
                clipPath:
                  "polygon(0 0, calc(100% - 22px) 0, 100% 22px, 100% 100%, 22px 100%, 0 calc(100% - 22px))",
              }}
            >
              <span
                className="pointer-events-none absolute left-0 top-0 h-12 w-12"
                style={{
                  background:
                    "linear-gradient(135deg, rgba(103,80,51,0.6) 0%, transparent 65%)",
                }}
              />
              <span
                className="pointer-events-none absolute bottom-0 right-0 h-12 w-12"
                style={{
                  background:
                    "linear-gradient(315deg, rgba(70,98,105,0.5) 0%, transparent 65%)",
                }}
              />

              <p
                className="text-[9px] tracking-[0.4em] uppercase"
                style={{ color: "rgba(253,248,205,0.35)" }}
              >
                Scan to Visit
              </p>

              <div
                className="relative p-4"
                style={{
                  background: "#FDF8CD",
                  boxShadow:
                    "0 0 0 1px rgba(103,80,51,0.5), 0 0 32px rgba(103,80,51,0.25), inset 0 0 0 1px rgba(103,80,51,0.15)",
                }}
              >
                <QRCodeSVG
                  value={QR_URL}
                  size={180}
                  bgColor="#FDF8CD"
                  fgColor="#1a0f05"
                  level="H"
                  imageSettings={{
                    src: "/gold.png",
                    height: 42,
                    width: 42,
                    excavate: true,
                  }}
                />
              </div>

              <div className="flex flex-col items-center gap-1">
                <p
                  className="text-[9px] tracking-[0.25em] uppercase"
                  style={{ color: "rgba(253,248,205,0.22)" }}
                >
                  mokshansut.com
                </p>
              </div>
              {user && (
                <button
                  type="submit"
                  className="sign-btn"
                  style={{
                    position: "relative",
                    marginTop: 32,
                    width: "100%",
                    overflow: "hidden",
                    padding: "15px 0",
                    fontSize: 13,
                    letterSpacing: "0.3em",
                    textTransform: "uppercase",
                    color: "#fff",
                    border: "none",
                    transition: "all 0.2s",
                    background:
                      "linear-gradient(135deg, #331C1D 0%, #675033 50%, #466269 100%)",
                    clipPath:
                      "polygon(0 0, calc(100% - 14px) 0, 100% 14px, 100% 100%, 14px 100%, 0 calc(100% - 14px))",
                  }}
                  onClick={() => signOut({ callbackUrl: "/" })}
                >
                  <span
                    className="shimmer"
                    style={{
                      position: "absolute",
                      inset: 0,
                      pointerEvents: "none",
                    }}
                  />
                  <span style={{ position: "relative", zIndex: 10 }}>
                    Log Out
                  </span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
