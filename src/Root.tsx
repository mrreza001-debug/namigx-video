import React from 'react';
import {Composition, getInputProps} from 'remotion';
import {Test} from './Test';
import {ExprGrid} from './ExprGrid';
import {StoryVideo, Timeline} from './engine/Video';
const ip = getInputProps() as unknown as Timeline;
export const Root: React.FC = () => (<>
  <Composition id="ExprGrid" component={ExprGrid} durationInFrames={30} fps={24} width={1080} height={1920}/>
  <Composition id="Test" component={Test} durationInFrames={90} fps={30} width={1080} height={1920}/>
  <Composition id="Story" component={StoryVideo as any} durationInFrames={Math.max(30, ip.total || 30)} fps={ip.fps || 24} width={720} height={1280} defaultProps={ip as any}/>
</>);
