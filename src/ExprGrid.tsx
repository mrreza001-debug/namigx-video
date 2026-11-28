import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {CartoonPerson} from './engine/Cartoon';
import {EXPRESSIONS} from './engine/Expressions';
import {base2D} from './engine/Person2D';

// QC sheet: every expression on the same character, labelled.
const look = {style: 'cartoon', skin: '#f7e3c8', hair: '#e0632a', hairStyle: 'short', shirt: '#f2a900', pants: '#2e3550', shoes: '#1d1d1d', glasses: true};
export const ExprGrid: React.FC = () => {
  const f = useCurrentFrame();
  const names = Object.keys(EXPRESSIONS);
  const cols = 6, cw = 1080 / cols, rh = 1920 / Math.ceil(names.length / cols);
  return (
    <AbsoluteFill style={{background: '#2b3a55'}}>
      <svg width={1080} height={1920}>
        {names.map((n, i) => {
          const cx = (i % cols) * cw + cw / 2, cy = Math.floor(i / cols) * rh;
          return (<g key={n}>
            <rect x={cx - cw / 2 + 3} y={cy + 3} width={cw - 6} height={rh - 6} rx={10} fill="#e9dcc2" />
            <g transform={`translate(0,${rh * 1.9})`}>
              <CartoonPerson look={look} pose={base2D()} x={cx} y={cy} h={rh * 2.1} expr={n} f={f} mouth={0} />
            </g>
            <text x={cx} y={cy + rh - 10} textAnchor="middle" fontSize={17} fontWeight={700} fontFamily="DejaVu Sans" fill="#111">{n}</text>
          </g>);
        })}
      </svg>
    </AbsoluteFill>
  );
};
