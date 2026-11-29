import {Composition, Still} from 'remotion';
import {Ad, AD_FRAMES} from './Ad';
import {Reel, ReelCover, REEL_FRAMES} from './Reel';
import {Reel2, Reel2Cover, REEL2_FRAMES} from './Reel2';
import {Reel3, Reel3Cover, REEL3_FRAMES} from './Reel3';
import {Reel4, Reel4Cover, REEL4_FRAMES} from './Reel4';
import {Reel5, Reel5Cover, REEL5_FRAMES} from './Reel5';
import {HomepageSlide} from './carousel/post04-homepage-5-seconds';
import {OutcomeSlide} from './carousel/post05-build-an-outcome';
import {CompetitorSlide} from './carousel/post07-competitor-looks-better';

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="ZyntriaxAd" component={Ad} durationInFrames={AD_FRAMES} fps={30} width={1920} height={1080} />
    <Composition id="WebsiteReel" component={Reel} durationInFrames={REEL_FRAMES} fps={30} width={1080} height={1920} />
    <Still id="WebsiteReelCover" component={ReelCover} width={1080} height={1920} />
    <Composition id="Reel02" component={Reel2} durationInFrames={REEL2_FRAMES} fps={30} width={1080} height={1920} />
    <Still id="Reel02Cover" component={Reel2Cover} width={1080} height={1920} />
    <Composition id="Reel03" component={Reel3} durationInFrames={REEL3_FRAMES} fps={30} width={1080} height={1920} />
    <Still id="Reel03Cover" component={Reel3Cover} width={1080} height={1920} />
    <Composition id="Reel05" component={Reel4} durationInFrames={REEL4_FRAMES} fps={30} width={1080} height={1920} />
    <Still id="Reel05Cover" component={Reel4Cover} width={1080} height={1920} />
    <Composition id="ContactFormReel" component={Reel5} durationInFrames={REEL5_FRAMES} fps={30} width={1080} height={1920} />
    <Still id="ContactFormReelCover" component={Reel5Cover} width={1080} height={1920} />
    {[0, 1, 2, 3].map((n) => (
      <Still key={`h${n}`} id={`Post04-Slide${n + 1}`} component={HomepageSlide} defaultProps={{n}} width={1080} height={1080} />
    ))}
    {[0, 1, 2, 3].map((n) => (
      <Still key={`o${n}`} id={`Post05-Slide${n + 1}`} component={OutcomeSlide} defaultProps={{n}} width={1080} height={1080} />
    ))}
    {[0, 1, 2, 3].map((n) => (
      <Still key={`c${n}`} id={`Post07-Slide${n + 1}`} component={CompetitorSlide} defaultProps={{n}} width={1080} height={1080} />
    ))}
    {(['ink', 'paper', 'royal', 'aurora', 'photo'] as const).flatMap((theme) =>
      [0, 1, 2, 3].map((n) => (
        <Still key={`c-${theme}-${n}`} id={`Post07-${theme}-Slide${n + 1}`} component={CompetitorSlide} defaultProps={{n, theme}} width={1080} height={1080} />
      )),
    )}
  </>
);
