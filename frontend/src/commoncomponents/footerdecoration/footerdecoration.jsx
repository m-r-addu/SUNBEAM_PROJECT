import { useId } from "react";
import "./footerdecoration.css";

export default function Decoration({
    className = "",
    height = 150
}) {

    const gradientId = useId();

    return (

        <div
            className={`features-decoration ${className}`}
            style={{ height }}
        >

            <svg
                viewBox="0 0 1440 150"
                preserveAspectRatio="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
            >

                {/* Gradient */}

                <defs>

                    <linearGradient id={gradientId}>

                        <stop
                            offset="0%"
                            stopColor="#e1daff"
                        />

                        <stop
                            offset="50%"
                            stopColor="#dbcdff"
                        />

                        <stop
                            offset="100%"
                            stopColor="#997aff"
                        />

                    </linearGradient>

                </defs>


                {/* Course Related Decorations */}

                <g
                    fill="none"
                    stroke="#a786ff"
                    strokeWidth="4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    opacity="1"
                >

                    {/* Open Book */}

                    <g transform="translate(65 35) scale(0.55)">

                        <path d="M0 10 Q20 0 40 10 V55 Q20 45 0 55 Z" />
                        <path d="M40 10 Q60 0 80 10 V55 Q60 45 40 55 Z" />
                        <path d="M40 10 V55" />

                        <path d="M8 20 Q20 15 32 20" />
                        <path d="M8 30 Q20 25 32 30" />

                        <path d="M48 20 Q60 15 72 20" />
                        <path d="M48 30 Q60 25 72 30" />

                    </g>


                    {/* Graduation Cap */}

                    <g transform="translate(220 25) scale(0.55)">

                        <path d="M0 20 L45 0 L90 20 L45 40 Z" />

                        <path d="M18 30 V50 Q45 65 72 50 V30" />

                        <path d="M90 20 V48" />

                        <circle cx="90" cy="52" r="4" />

                    </g>


                    {/* Laptop */}

                    <g transform="translate(380 35) scale(0.55)">

                        <rect
                            x="10"
                            y="0"
                            width="80"
                            height="50"
                            rx="5"
                        />

                        <path d="M0 55 H100 L92 65 H8 Z" />

                        <path d="M35 18 L25 28 L35 38" />
                        <path d="M65 18 L75 28 L65 38" />
                        <path d="M55 16 L45 40" />

                    </g>


                    {/* Pencil */}

                    <g transform="translate(535 60) scale(0.55)">

                        <path d="M0 65 L15 35 L60 0 L75 15 L30 60 Z" />

                        <path d="M60 0 L75 15" />
                        <path d="M0 65 L20 58" />
                        <path d="M48 10 L63 25" />

                    </g>


                    {/* Stack of Books */}

                    <g transform="translate(690 60) scale(0.55)">

                        <rect x="0" y="45" width="85" height="18" rx="4" />
                        <rect x="10" y="25" width="80" height="18" rx="4" />
                        <rect x="5" y="5" width="75" height="18" rx="4" />

                        <path d="M12 14 H65" />
                        <path d="M17 34 H75" />
                        <path d="M7 54 H70" />

                    </g>


                    {/* Certificate */}

                    <g transform="translate(850 40) scale(0.55)">

                        <rect
                            x="0"
                            y="0"
                            width="75"
                            height="55"
                            rx="5"
                        />

                        <path d="M12 12 H63" />
                        <path d="M12 22 H50" />
                        <path d="M12 32 H40" />

                        <circle cx="60" cy="40" r="8" />

                        <path d="M55 47 L55 65 L60 59 L65 65 V47" />

                    </g>


                    {/* Target */}

                    <g transform="translate(1010 30) scale(0.55)">

                        <circle cx="30" cy="30" r="30" />
                        <circle cx="30" cy="30" r="20" />
                        <circle cx="30" cy="30" r="10" />

                        <path d="M30 30 L60 0" />
                        <path d="M45 0 H60 V15" />

                    </g>


                    {/* Light Bulb */}

                    <g transform="translate(1160 20) scale(0.55)">

                        <path d="M20 45 Q0 35 0 20 A20 20 0 1 1 40 20 Q40 35 20 45" />

                        <path d="M12 48 H28" />
                        <path d="M14 54 H26" />
                        <path d="M16 60 H24" />

                        <path d="M20 10 V30" />
                        <path d="M10 20 H30" />

                    </g>


                    {/* Code Symbol */}

                    <g transform="translate(1300 35) scale(0.55)">

                        <path d="M20 0 L0 20 L20 40" />
                        <path d="M40 0 L60 20 L40 40" />
                        <path d="M35 -5 L25 45" />

                    </g>

                </g>


                {/* Small Sparkles */}

                <g
                    fill="#9373ff"
                    opacity="0.8"
                >

                    {[
                        [35, 20],
                        [150, 50],
                        [190, 15],
                        [320, 60],
                        [350, 40],
                        [480, 60],
                        [505, 75],
                        [635, 55],
                        [665, 80],
                        [800, 55],
                        [820, 65],
                        [960, 50],
                        [980, 20],
                        [1110, 55],
                        [1140, 15],
                        [1250, 50],
                        [1280, 20],
                        [1380, 45]
                    ].map(([x, y], index) => (

                        <g
                            key={index}
                            transform={`translate(${x} ${y})`}
                        >

                            <path d="M0 -5 Q0 0 5 0 Q0 0 0 5 Q0 0 -5 0 Q0 0 0 -5" />

                        </g>

                    ))}

                </g>


                {/* Decorative Dots */}

                <g fill="#ae95ff" opacity="0.65">

                    {Array.from({ length: 45 }, (_, i) => (

                        <circle
                            key={i}
                            cx={20 + i * 32}
                            cy={20 + (i * 17 % 45)}
                            r={i % 3 === 0 ? 2 : 1.2}
                        />

                    ))}

                </g>


                {/* Bottom Purple Wave */}

                <path
                    d="M0 95 C300 65 400 145 720 130
       S1100 60 1440 120
       V150 H0 Z"
                    fill={`url(#${gradientId})`}
                />

            </svg>

        </div>

    );

}