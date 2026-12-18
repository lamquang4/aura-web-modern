import { motion } from "framer-motion";
import Button from "../../ui/Button";

interface Props {
  isOpened: boolean;
  onOpen: () => void;
}

// Kích thước & màu
const W = 330;
const H = 390;
const HINGE = 120; // y của đường gấp nắp (miệng phong bì)
const KRAFT = "#C8A97E";
const LINER = "#E6CE86";

// Nắp đóng: tam giác chỉ xuống, đầu nắp bo tròn
const FLAP_CLOSED = "M0,120 L148,258 Q165,274 182,258 L330,120 Z";
// Nắp mở: đối xứng qua đường gấp, chỉ lên
const FLAP_OPEN = "M0,120 L148,-18 Q165,-34 182,-18 L330,120 Z";
// Mặt trước (túi)
const POCKET =
  "M0,120 L122,226 Q128,232 136,232 L194,232 Q202,232 208,226 L330,120 L330,390 L0,390 Z";

function createFibers(seed: number, count: number, yMin: number, yMax: number) {
  let value = seed;
  const random = () => {
    value = (value * 1664525 + 1013904223) % 4294967296;
    return value / 4294967296;
  };

  return Array.from({ length: count }, () => {
    const x = random() * W;
    const y = yMin + random() * (yMax - yMin);
    const length = 3 + random() * 9;
    const angle = (random() - 0.5) * 1.1;
    const bend = (random() - 0.5) * 3;
    const ex = x + Math.cos(angle) * length;
    const ey = y + Math.sin(angle) * length;
    return {
      d: `M${x.toFixed(1)},${y.toFixed(1)} Q${((x + ex) / 2).toFixed(1)},${(
        (y + ey) / 2 +
        bend
      ).toFixed(1)} ${ex.toFixed(1)},${ey.toFixed(1)}`,
      light: random() > 0.55,
      opacity: 0.04 + random() * 0.07,
      width: 0.3 + random() * 0.35,
    };
  });
}

function PaperFibers({
  fibers,
  dark = "#4a3210",
  light = "#F6E6C2",
}: {
  fibers: ReturnType<typeof createFibers>;
  dark?: string;
  light?: string;
}) {
  return (
    <g fill="none" strokeLinecap="round">
      {fibers.map((fiber, index) => (
        <path
          key={index}
          d={fiber.d}
          stroke={fiber.light ? light : dark}
          strokeOpacity={fiber.opacity * 0.9431125}
          strokeWidth={fiber.width}
        />
      ))}
    </g>
  );
}

function PaperFilters({ id, seed }: { id: string; seed: number }) {
  return (
    <>
      <filter id={`${id}-grain`} x="0" y="0" width="100%" height="100%">
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.729 0.6885"
          numOctaves={3}
          seed={seed}
        />
        <feColorMatrix
          type="matrix"
          values="0 0 0 0 0.24
                  0 0 0 0 0.16
                  0 0 0 0 0.06
                  1.6 0 0 0 -0.62"
        />
      </filter>

      <filter id={`${id}-fiber`} x="0" y="0" width="100%" height="100%">
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.00972 0.2592"
          numOctaves={3}
          seed={seed + 7}
        />
        <feColorMatrix
          type="matrix"
          values="0 0 0 0 0.3
                  0 0 0 0 0.2
                  0 0 0 0 0.08
                  1.9 0 0 0 -0.78"
        />
      </filter>

      {/* Độ nổi bề mặt: ánh sáng chiếu xiên lên nhiễu → vân lồi lõm */}
      <filter id={`${id}-emboss`} x="0" y="0" width="100%" height="100%">
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.4455 0.567"
          numOctaves={2}
          seed={seed + 13}
          result="noise"
        />
        <feDiffuseLighting
          in="noise"
          surfaceScale={1.6}
          diffuseConstant={1.05}
          lightingColor="#ffffff"
        >
          <feDistantLight azimuth={225} elevation={58} />
        </feDiffuseLighting>
      </filter>

      <filter id={`${id}-mottle`} x="0" y="0" width="100%" height="100%">
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.01458 0.02025"
          numOctaves={2}
          seed={seed + 21}
        />
        <feColorMatrix
          type="matrix"
          values="0 0 0 0 0.35
                  0 0 0 0 0.24
                  0 0 0 0 0.09
                  0 1.2 0 0 -0.42"
        />
      </filter>
    </>
  );
}

function PaperTexture({
  id,
  x,
  y,
  width,
  height,
  grain = 0.2,
  fiber = 0.14,
  emboss = 0.2,
  mottle = 0.21,
}: {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  grain?: number;
  fiber?: number;
  emboss?: number;
  mottle?: number;
}) {
  const rect = { x, y, width, height };
  return (
    <g style={{ pointerEvents: "none" }}>
      <rect
        {...rect}
        filter={`url(#${id}-mottle)`}
        opacity={mottle * 0.9431125}
      />
      <rect
        {...rect}
        filter={`url(#${id}-emboss)`}
        opacity={emboss * 0.9431125}
        style={{ mixBlendMode: "soft-light" }}
      />
      <rect
        {...rect}
        filter={`url(#${id}-fiber)`}
        opacity={fiber * 0.9431125}
      />
      <rect
        {...rect}
        filter={`url(#${id}-grain)`}
        opacity={grain * 0.9431125}
      />
    </g>
  );
}

const LINER_FIBERS = createFibers(17, 14, HINGE, H);
const POCKET_FIBERS = createFibers(29, 17, HINGE, H);
const FLAP_OUT_FIBERS = createFibers(41, 8, HINGE, 274);
const FLAP_IN_FIBERS = createFibers(53, 6, -34, HINGE);

const faceStyle: React.CSSProperties = {
  position: "absolute",
  top: 0,
  left: 0,
  overflow: "visible",
  backfaceVisibility: "hidden",
  WebkitBackfaceVisibility: "hidden",
};

function Envelope({ isOpened, onOpen }: Props) {
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        pointerEvents: "none",
        zIndex: 0,
      }}
    >
      <motion.div
        initial={false}
        animate={
          isOpened
            ? {
                opacity: 0,
                y: 30,
                transition: {
                  delay: 1.4,
                  duration: 0.3,
                  ease: [0.4, 0, 0.2, 1],
                },
              }
            : {
                opacity: 1,
                y: 0,
                transition: { duration: 0.4, ease: [0.4, 0, 0.2, 1] },
              }
        }
        style={{
          position: "relative",
          top: -60,
          width: W,
          height: H,
          pointerEvents: isOpened ? "none" : "auto",
        }}
      >
        <svg
          width={W}
          height={H}
          viewBox={`0 0 ${W} ${H}`}
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            overflow: "visible",
            zIndex: 10,
          }}
        >
          <defs>
            <PaperFilters id="env-liner" seed={3} />
            <PaperFilters id="env-pocket" seed={11} />

            <clipPath id="env-clip-back">
              <rect x={0} y={HINGE} width={W} height={H - HINGE} />
            </clipPath>
            <clipPath id="env-clip-pocket">
              <path d={POCKET} />
            </clipPath>

            <pattern
              id="env-liner-pattern"
              width={14}
              height={14}
              patternUnits="userSpaceOnUse"
              patternTransform="rotate(45)"
            >
              <path
                d="M0,7 H14 M7,0 V14"
                stroke="#B99A52"
                strokeOpacity={0.04}
                strokeWidth={0.8}
              />
              <circle cx={7} cy={7} r={1.1} fill="#B99A52" fillOpacity={0.05} />
            </pattern>

            <linearGradient id="env-liner-shade" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#B99A52" stopOpacity="0.3" />
              <stop offset="0.35" stopColor="#B99A52" stopOpacity="0.12" />
              <stop offset="1" stopColor="#B99A52" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="env-pocket-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#CEB088" />
              <stop offset="1" stopColor="#BD9B70" />
            </linearGradient>
            <linearGradient id="env-pocket-side" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#5a3d1a" stopOpacity="0.16" />
              <stop offset="0.18" stopColor="#5a3d1a" stopOpacity="0" />
              <stop offset="0.82" stopColor="#5a3d1a" stopOpacity="0" />
              <stop offset="1" stopColor="#5a3d1a" stopOpacity="0.16" />
            </linearGradient>

            <linearGradient id="env-pocket-bottom" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0.7" stopColor="#3a2508" stopOpacity="0" />
              <stop offset="1" stopColor="#3a2508" stopOpacity="0.14" />
            </linearGradient>
            <filter
              id="env-pocket-shadow"
              filterUnits="userSpaceOnUse"
              x={-20}
              y={80}
              width={370}
              height={340}
            >
              <feDropShadow
                dx={0}
                dy={-1}
                stdDeviation={2.2}
                floodColor="#4a3210"
                floodOpacity={0.35}
              />
            </filter>
          </defs>

          <g clipPath="url(#env-clip-back)">
            <rect x={0} y={HINGE} width={W} height={H - HINGE} fill={LINER} />
            <rect
              x={0}
              y={HINGE}
              width={W}
              height={H - HINGE}
              fill="url(#env-liner-pattern)"
            />
            <PaperTexture
              id="env-liner"
              x={0}
              y={HINGE}
              width={W}
              height={H - HINGE}
              grain={0.14}
              fiber={0.07}
              emboss={0.15}
              mottle={0.14}
            />
            <rect
              x={0}
              y={HINGE}
              width={W}
              height={H - HINGE}
              fill="url(#env-liner-shade)"
            />
            <PaperFibers fibers={LINER_FIBERS} dark="#8a6d2a" light="#FFF4C8" />
          </g>

          <path
            d={POCKET}
            fill="url(#env-pocket-fill)"
            filter="url(#env-pocket-shadow)"
          />
          <g clipPath="url(#env-clip-pocket)">
            <PaperTexture
              id="env-pocket"
              x={0}
              y={HINGE}
              width={W}
              height={H - HINGE}
            />
            <path d={POCKET} fill="url(#env-pocket-side)" />
            <path d={POCKET} fill="url(#env-pocket-bottom)" />
            <PaperFibers fibers={POCKET_FIBERS} />

            <g fill="none" strokeLinecap="round">
              <path
                d="M0,390 L122,232"
                stroke="#4a3210"
                strokeOpacity={0.24}
                strokeWidth={1.1}
              />
              <path
                d="M1.6,390 L123.6,233"
                stroke="#F0DDB8"
                strokeOpacity={0.32}
                strokeWidth={0.8}
              />
              <path
                d="M330,390 L208,232"
                stroke="#4a3210"
                strokeOpacity={0.24}
                strokeWidth={1.1}
              />
              <path
                d="M328.4,390 L206.4,233"
                stroke="#F0DDB8"
                strokeOpacity={0.32}
                strokeWidth={0.8}
              />
            </g>

            <path
              d="M0,120 L122,226 Q128,232 136,232 L194,232 Q202,232 208,226 L330,120"
              fill="none"
              stroke="#E8D3A8"
              strokeOpacity={0.6}
              strokeWidth={2.4}
              strokeLinejoin="round"
            />
            <path
              d="M0,123 L121,228 Q128,235 136,235 L194,235 Q202,235 209,228 L330,123"
              fill="none"
              stroke="#4a3210"
              strokeOpacity={0.16}
              strokeWidth={1.2}
              strokeLinejoin="round"
            />

            <path
              d={POCKET}
              fill="none"
              stroke="#F0DDB8"
              strokeOpacity={0.1}
              strokeWidth={1.4}
            />
          </g>
        </svg>

        <motion.div
          initial={false}
          animate={{ rotateX: isOpened ? 180 : 0 }}
          transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: W,
            height: H,
            zIndex: 20,
            transformOrigin: `50% ${HINGE}px`,
            transformPerspective: 1100,
            transformStyle: "preserve-3d",
            pointerEvents: "none",
          }}
        >
          <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={faceStyle}>
            <defs>
              <PaperFilters id="env-flapout" seed={23} />
              <clipPath id="env-clip-flap-out">
                <path d={FLAP_CLOSED} />
              </clipPath>
              <linearGradient
                id="env-flap-out-fill"
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop offset="0" stopColor="#D3B78F" />
                <stop offset="1" stopColor="#C4A374" />
              </linearGradient>
              <linearGradient id="env-flap-out-tip" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0.55" stopColor="#3a2508" stopOpacity="0" />
                <stop offset="1" stopColor="#3a2508" stopOpacity="0.1" />
              </linearGradient>
              <filter
                id="env-flap-shadow"
                filterUnits="userSpaceOnUse"
                x={-20}
                y={100}
                width={370}
                height={220}
              >
                <feDropShadow
                  dx={0}
                  dy={3.5}
                  stdDeviation={3.2}
                  floodColor="#3a2508"
                  floodOpacity={0.42}
                />
              </filter>
            </defs>
            <path
              d={FLAP_CLOSED}
              fill="url(#env-flap-out-fill)"
              filter="url(#env-flap-shadow)"
            />
            <g clipPath="url(#env-clip-flap-out)">
              <PaperTexture
                id="env-flapout"
                x={0}
                y={HINGE}
                width={W}
                height={274 - HINGE}
              />
              <path d={FLAP_CLOSED} fill="url(#env-flap-out-tip)" />
              <PaperFibers fibers={FLAP_OUT_FIBERS} />

              <path
                d={FLAP_CLOSED}
                fill="none"
                stroke="#EAD6AC"
                strokeOpacity={0.5}
                strokeWidth={3}
                strokeLinejoin="round"
              />
              <path
                d={`M0,${HINGE + 2} L${W},${HINGE + 2}`}
                stroke="#F0DDB8"
                strokeOpacity={0.35}
                strokeWidth={1}
              />
              <path
                d={`M0,${HINGE + 0.5} L${W},${HINGE + 0.5}`}
                stroke="#4a3210"
                strokeOpacity={0.18}
                strokeWidth={0.8}
              />
            </g>
          </svg>

          <svg
            width={W}
            height={H}
            viewBox={`0 0 ${W} ${H}`}
            style={{
              ...faceStyle,
              transform: "rotateX(180deg)",
              transformOrigin: `50% ${HINGE}px`,
            }}
          >
            <defs>
              <PaperFilters id="env-flapin" seed={37} />
              <clipPath id="env-clip-flap-in">
                <path d={FLAP_OPEN} />
              </clipPath>
              <pattern
                id="env-flap-pattern"
                width={14}
                height={14}
                patternUnits="userSpaceOnUse"
                patternTransform="rotate(45)"
              >
                <path
                  d="M0,7 H14 M7,0 V14"
                  stroke="#B99A52"
                  strokeOpacity={0.04}
                  strokeWidth={0.8}
                />
                <circle
                  cx={7}
                  cy={7}
                  r={1.1}
                  fill="#B99A52"
                  fillOpacity={0.05}
                />
              </pattern>
              <linearGradient
                id="env-flap-in-shade"
                x1="0"
                y1="1"
                x2="0"
                y2="0"
              >
                <stop offset="0" stopColor="#A9893F" stopOpacity="0.28" />
                <stop offset="0.3" stopColor="#A9893F" stopOpacity="0.1" />
                <stop offset="1" stopColor="#A9893F" stopOpacity="0" />
              </linearGradient>
              <linearGradient
                id="env-flap-border-tex"
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop offset="0" stopColor="#E8D3A8" stopOpacity="0.18" />
                <stop offset="1" stopColor="#4a3210" stopOpacity="0.1" />
              </linearGradient>
            </defs>
            <g clipPath="url(#env-clip-flap-in)">
              <path d={FLAP_OPEN} fill={LINER} />
              <path d={FLAP_OPEN} fill="url(#env-flap-pattern)" />
              <PaperTexture
                id="env-flapin"
                x={0}
                y={-34}
                width={W}
                height={HINGE + 34}
                grain={0.14}
                fiber={0.07}
                emboss={0.15}
                mottle={0.14}
              />
              <path d={FLAP_OPEN} fill="url(#env-flap-in-shade)" />
              <PaperFibers
                fibers={FLAP_IN_FIBERS}
                dark="#8a6d2a"
                light="#FFF4C8"
              />

              <path
                d={`M0,${HINGE + 20} L0,${HINGE} L148,-18 Q165,-34 182,-18 L${W},${HINGE} L${W},${HINGE + 20}`}
                fill="none"
                stroke={KRAFT}
                strokeWidth={26}
                strokeLinejoin="round"
              />
              <path
                d={`M0,${HINGE + 20} L0,${HINGE} L148,-18 Q165,-34 182,-18 L${W},${HINGE} L${W},${HINGE + 20}`}
                fill="none"
                stroke="url(#env-flap-border-tex)"
                strokeWidth={26}
                strokeLinejoin="round"
              />
              {/* đường gấp chân nắp */}
              <path
                d={`M0,${HINGE - 0.5} L${W},${HINGE - 0.5}`}
                stroke="#B89A45"
                strokeOpacity={0.7}
                strokeWidth={1}
              />
              <path
                d={`M0,${HINGE - 2} L${W},${HINGE - 2}`}
                stroke="#F6E7B0"
                strokeOpacity={0.6}
                strokeWidth={1}
              />
            </g>
            <path
              d={FLAP_OPEN}
              fill="none"
              stroke="#6e4f27"
              strokeOpacity={0.35}
              strokeWidth={0.8}
              strokeLinejoin="round"
            />
          </svg>
        </motion.div>

        <motion.div
          initial={false}
          animate={{ opacity: isOpened ? 0 : 1, scale: isOpened ? 0.5 : 1 }}
          transition={{ duration: 0.25 }}
          style={{
            position: "absolute",
            top: 244,
            left: 149,
            zIndex: 30,
          }}
        >
          <Button
            onClick={onOpen}
            onPointerDown={(e) => e.stopPropagation()}
            className="bg-yellow-400 w-[32px] h-[32px] rounded-full hover-scale shadow-md"
          />
        </motion.div>
      </motion.div>
    </div>
  );
}

export default Envelope;
