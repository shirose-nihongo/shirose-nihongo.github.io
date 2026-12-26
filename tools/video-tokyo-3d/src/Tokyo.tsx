import React from "react";
import { AbsoluteFill, Audio, Easing, OffthreadVideo, Sequence, continueRender, delayRender, interpolate, staticFile, useCurrentFrame } from "remotion";

/* Rekaman Blender 24 fps, 216 frame per tempat (lihat blender/render.py) */
export const FPS = 24;
const SCENE = 216;
const OVERLAP = 12;
export const TOTAL_FRAMES = SCENE * 2 - OVERLAP;

const hold = delayRender("muat font");
Promise.all(
  [["Judul Sans", "NotoSansJP.ttf", "100 900"], ["Judul Pop", "DelaGothicOne.ttf", "400"], ["Judul Kuas", "YujiSyuku.ttf", "400"]].map(([name, file, weight]) =>
    new FontFace(name, `url(${staticFile(file)})`, { weight }).load().then((f) => document.fonts.add(f)),
  ),
).then(() => continueRender(hold));

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const out = Easing.bezier(0.16, 1, 0.3, 1);

/* Judul tempat: tiap kanji naik bergantian dengan cara bacanya di atas, hilang sebelum shot kedua. */
const Title: React.FC<{ parts: [string, string][]; latin: string; accent: string; font: string }> = ({ parts, latin, accent, font }) => {
  const f = useCurrentFrame();
  if (f > 82) return null;
  return (
    <AbsoluteFill style={{ opacity: interpolate(f, [70, 82], [1, 0], clamp) }}>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(6,6,18,.66) 0%, rgba(6,6,18,.42) 26%, rgba(6,6,18,0) 44%)", opacity: interpolate(f, [0, 12], [0, 1], clamp) }} />
      <div style={{ position: "absolute", top: 230, left: 0, right: 0, textAlign: "center", color: "#fff" }}>
        <div style={{ display: "flex", justifyContent: "center" }}>
          {parts.map(([kanji, yomi], i) => {
            const k = interpolate(f, [5 + i * 4, 21 + i * 4], [0, 1], { ...clamp, easing: out });
            return (
              <div key={kanji} style={{ transform: `translateY(${(1 - k) * 90}px)`, opacity: k, padding: "0 6px" }}>
                <div style={{ font: '700 46px "Judul Sans"', marginBottom: 2 }}>{yomi}</div>
                <div style={{ fontFamily: `"${font}"`, fontSize: 230, lineHeight: 1.12, textShadow: "0 6px 30px rgba(0,0,0,.45)" }}>{kanji}</div>
              </div>
            );
          })}
        </div>
        <div style={{ height: 8, width: interpolate(f, [18, 36], [0, 340], { ...clamp, easing: out }), background: accent, margin: "22px auto 20px" }} />
        <div style={{ font: '900 62px "Judul Sans"', opacity: interpolate(f, [24, 36], [0, 1], clamp) }}>{latin}</div>
      </div>
    </AbsoluteFill>
  );
};

/* Asakusa membuka di atas Akihabara dari garis tengah, seperti pintu geser. */
const Doors: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const k = interpolate(useCurrentFrame(), [0, OVERLAP], [50, 0], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  return <AbsoluteFill style={{ clipPath: `inset(0 ${k}% 0 ${k}%)` }}>{children}</AbsoluteFill>;
};

const Clip: React.FC<{ file: string }> = ({ file }) => <OffthreadVideo muted src={staticFile(file)} style={{ width: "100%", height: "100%" }} />;

export const Tokyo: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#05060f" }}>
      <Sequence durationInFrames={SCENE}>
        <Clip file="akihabara.mp4" />
        <Title parts={[["秋", "あき"], ["葉", "は"], ["原", "ばら"]]} latin="Akihabara" accent="#ff3d8b" font="Judul Pop" />
      </Sequence>
      <Sequence from={SCENE - OVERLAP} durationInFrames={SCENE}>
        <Doors>
          <Clip file="asakusa.mp4" />
          <Title parts={[["浅", "あさ"], ["草", "くさ"]]} latin="Asakusa" accent="#e0322b" font="Judul Kuas" />
        </Doors>
      </Sequence>
      <AbsoluteFill style={{ background: "#05060f", opacity: interpolate(f, [TOTAL_FRAMES - 12, TOTAL_FRAMES - 1], [0, 1], clamp) }} />
      <Audio src={staticFile("musik.m4a")} />
    </AbsoluteFill>
  );
};
