import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {DBCooper, T as dbCooper} from './dbcooper/Video';
import {DBCooperThumbTall, DBCooperThumbWide} from './dbcooper/thumbs';
import {Celeste, T as celeste} from './celeste/Video';
import {Fitz, T as fitz} from './fitz/Video';
import {Coffee, T as coffee} from './coffee/Video';
import {Dyatlov, T as dyatlov} from './dyatlov/Video';
import {Alcatraz, T as alcatraz} from './alcatraz/Video';
import {Economist, T as economist} from './economist/Video';
import {MH370, T as mh370} from './mh370/Video';
import {Hoffa, T as hoffa} from './hoffa/Video';
import {BakerSt, T as bakerst} from './bakerst/Video';
import {Room1046, T as room1046} from './room1046/Video';
import {Annabelle, T as annabelle} from './annabelle/Video';
import {Flannan, T as flannan} from './flannan/Video';
import {FlannanThumb} from './flannan/scenes';
import {Flight19, T as flight19} from './flight19/Video';
import {Flight19Thumb} from './flight19/scenes';
import {Sodder, T as sodder} from './sodder/Video';
import {SodderThumb} from './sodder/scenes';
import {Zodiac, T as zodiac} from './zodiac/Video';
import {ZodiacThumb} from './zodiac/scenes';
import {Dunbar, T as dunbar} from './dunbar/Video';
import {DunbarThumb} from './dunbar/scenes';
import {Somerton, T as somerton} from './somerton/Video';
import {SomertonThumb} from './somerton/scenes';
import {Dillinger, T as dillinger} from './dillinger/Video';
import {DillingerThumb} from './dillinger/scenes';
import {Mcnair, T as mcnair} from './mcnair/Video';
import {McnairThumb} from './mcnair/scenes';
import {Choi, T as choi} from './choi/Video';
import {ChoiThumb} from './choi/scenes';
import {Vaujour, T as vaujour} from './vaujour/Video';
import {VaujourThumb} from './vaujour/scenes';
import {Bundy, T as bundy} from './bundy/Video';
import {BundyThumb} from './bundy/scenes';
import {BundyFinal, T as bundyFinal} from './bundyfinal/Video';
import {BundyFinalThumb} from './bundyfinal/scenes';
import {Titanic, T as titanic} from './titanic/Video';
import {TitanicThumb} from './titanic/scenes';
import {Chernobyl, T as chernobyl} from './chernobyl/Video';
import {ChernobylThumb} from './chernobyl/scenes';
import {Cropsey, T as cropsey} from './cropsey/Video';
import {CropseyThumb} from './cropsey/scenes';
import {Watcher, T as watcher} from './watcher/Video';
import {WatcherThumb} from './watcher/scenes';
import {Pompeii, T as pompeii} from './pompeii/Video';
import {PompeiiThumb} from './pompeii/scenes';
import {Bhopal, T as bhopal} from './bhopal/Video';
import {BhopalThumb} from './bhopal/scenes';
import {Kursk, T as kursk} from './kursk/Video';
import {KurskThumb} from './kursk/scenes';
import {Yuba, T as yuba} from './yuba/Video';
import {YubaThumb} from './yuba/scenes';
import {Springfield, T as springfield} from './springfield/Video';
import {SpringfieldThumb} from './springfield/scenes';
import {Roanoke, T as roanoke} from './roanoke/Video';
import {RoanokeThumb} from './roanoke/scenes';
import {Cyclops, T as cyclops} from './cyclops/Video';
import {CyclopsThumb} from './cyclops/scenes';
import {Earhart, T as earhart} from './earhart/Video';
import {EarhartThumb} from './earhart/scenes';
import {COVERS, SeriesCover} from './thumbs/Covers';
import {Hindenburg, T as hindenburg} from './hindenburg/Video';
import {TitanicDead, T as titanicdead} from './titanicdead/Video';
import {Lockerbie, T as lockerbie} from './lockerbie/Video';
import {Hiroshima, T as hiroshima} from './hiroshima/Video';
import {PearlHarbor, T as pearlharbor} from './pearlharbor/Video';
import {Onoda, T as onoda} from './onoda/Video';
import {Shackleton, T as shackleton} from './shackleton/Video';
import {Apollo13, T as apollo13} from './apollo13/Video';
import {Apollo13Illus, ILLUS_FRAMES} from './apollo13/Illus';
import {Truce, T as truce} from './truce/Video';
import {Alcatraz2, T as alcatraz2} from './alcatraz2/Video';
import {Joughin, T as joughin} from './joughin/Video';
import {Birdman, T as birdman} from './birdman/Video';
import {Battle, T as battle} from './battle/Video';
import {Scott, T as scott} from './scott/Video';
import {Colton, T as colton} from './colton/Video';
import {Apollo8, T as apollo8} from './apollo8/Video';
import {Jfk, T as jfk} from './jfk/Video';
import {Andes, T as andes} from './andes/Video';
import {Hitler, T as hitler} from './hitler/Video';
import {Stalin, T as stalin} from './stalin/Video';
import {Lincoln, T as lincoln} from './lincoln/Video';
import {Diana, T as diana} from './diana/Video';
import {Elvis, T as elvis} from './elvis/Video';
import {Challenger, T as challenger} from './challenger/Video';
import {Bunker, T as bunker} from './bunker/Video';
import {Rommel, T as rommel} from './rommel/Video';
import {MH370b, MH370bThumb, T as mh370b} from './mh370b/Video';
import {MH370c, MH370cThumb, T as mh370c} from './mh370c/Video';
import {DBCooper2, T as dbcooper2} from './dbcooper2/Video';
import {Kuan, KuanThumb, T as kuan} from './kuan/Video';
import {Laash, LaashThumb, T as laash} from './laash/Video';
import {Cab, CabThumb, T as cab} from './cab/Video';
import {ApnaCall, ApnaCallThumb, T as apnacall} from './apnacall/Video';
import {Lighthouse, LighthouseThumb, T as lighthouse} from './lighthouse/Video';
import {Napoleon, T as napoleon} from './napoleon/Video';
import {HorrorTest, HORROR_FRAMES} from './horrortest/Video';
import {AquiryTeaser, TEASER_FRAMES} from './aquiry/Teaser';
import {Chapo, T as chapo} from './chapo/Video';
import {ChapoThumb} from './chapo/scenes';
import {Aquiry, T as aquiry} from './aquiry/Video';
import {AquiryThumb} from './aquiry/scenes';
import {Magee, T as magee} from './magee/Video';
import {MageeThumb} from './magee/scenes';
import {Isdal, T as isdal} from './isdal/Video';
import {IsdalThumb} from './isdal/scenes';
import {Gone, GoneClipBg, GoneThumb, T as gone} from './gone/Video';
import {CooperLong, T as cooperlong} from './cooperlong/Video';
import {CooperThumb} from './cooperlong/Thumb';
import {CooperThumb2} from './cooperlong/Thumb2';
import {Kemper, T as kemper} from './kemper/Video';
import {FPS, H, TOTAL_FRAMES, W} from './lib';
import {Short} from './Video';

const Root: React.FC = () => (
  <>
    <Composition id="Short" component={Short} durationInFrames={TOTAL_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="DBCooper" component={DBCooper} durationInFrames={dbCooper.totalFrames} fps={FPS} width={W} height={H} />
    <Composition id="DBCooperThumbWide" component={DBCooperThumbWide} durationInFrames={1} fps={FPS} width={1920} height={1080} />
    <Composition id="DBCooperThumbTall" component={DBCooperThumbTall} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="Kemper" component={Kemper} durationInFrames={kemper.totalFrames} fps={FPS} width={W} height={H} />
    <Composition id="Celeste" component={Celeste} durationInFrames={celeste.totalFrames} fps={FPS} width={W} height={H} />
    <Composition id="Fitz" component={Fitz} durationInFrames={fitz.totalFrames} fps={FPS} width={W} height={H} />
    <Composition id="CooperThumb" component={CooperThumb} durationInFrames={1} fps={FPS} width={1280} height={720} />
    <Composition id="CooperThumb2" component={CooperThumb2} durationInFrames={1} fps={FPS} width={1280} height={720} />
    <Composition id="CooperLong" component={CooperLong} durationInFrames={cooperlong.totalFrames} fps={FPS} width={1920} height={1080} />
    <Composition id="MH370" component={MH370} durationInFrames={mh370.totalFrames} fps={FPS} width={W} height={H} />
    <Composition id="Hoffa" component={Hoffa} durationInFrames={hoffa.totalFrames} fps={FPS} width={W} height={H} />
    <Composition id="BakerSt" component={BakerSt} durationInFrames={bakerst.totalFrames} fps={FPS} width={W} height={H} />
    <Composition id="Room1046" component={Room1046} durationInFrames={room1046.totalFrames} fps={FPS} width={W} height={H} />
    <Composition id="Annabelle" component={Annabelle} durationInFrames={annabelle.totalFrames} fps={FPS} width={W} height={H} />
    <Composition id="Flannan" component={Flannan} durationInFrames={flannan.totalFrames} fps={FPS} width={W} height={H} />
    <Composition id="FlannanThumb" component={FlannanThumb} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="Flight19" component={Flight19} durationInFrames={flight19.totalFrames} fps={FPS} width={W} height={H} />
    <Composition id="Flight19Thumb" component={Flight19Thumb} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="Sodder" component={Sodder} durationInFrames={sodder.totalFrames} fps={FPS} width={W} height={H} />
    <Composition id="SodderThumb" component={SodderThumb} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="Zodiac" component={Zodiac} durationInFrames={zodiac.totalFrames} fps={FPS} width={W} height={H} />
    <Composition id="ZodiacThumb" component={ZodiacThumb} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="Dunbar" component={Dunbar} durationInFrames={dunbar.totalFrames} fps={FPS} width={W} height={H} />
    <Composition id="DunbarThumb" component={DunbarThumb} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="Somerton" component={Somerton} durationInFrames={somerton.totalFrames} fps={FPS} width={W} height={H} />
    <Composition id="SomertonThumb" component={SomertonThumb} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="Dillinger" component={Dillinger} durationInFrames={dillinger.totalFrames} fps={FPS} width={W} height={H} />
    <Composition id="DillingerThumb" component={DillingerThumb} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="Mcnair" component={Mcnair} durationInFrames={mcnair.totalFrames} fps={FPS} width={W} height={H} />
    <Composition id="McnairThumb" component={McnairThumb} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="Choi" component={Choi} durationInFrames={choi.totalFrames} fps={FPS} width={W} height={H} />
    <Composition id="ChoiThumb" component={ChoiThumb} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="Vaujour" component={Vaujour} durationInFrames={vaujour.totalFrames} fps={FPS} width={W} height={H} />
    <Composition id="VaujourThumb" component={VaujourThumb} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="Bundy" component={Bundy} durationInFrames={bundy.totalFrames} fps={FPS} width={W} height={H} />
    <Composition id="BundyThumb" component={BundyThumb} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="BundyFinal" component={BundyFinal} durationInFrames={bundyFinal.totalFrames} fps={FPS} width={W} height={H} />
    <Composition id="BundyFinalThumb" component={BundyFinalThumb} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="Titanic" component={Titanic} durationInFrames={titanic.totalFrames} fps={FPS} width={W} height={H} />
    <Composition id="TitanicThumb" component={TitanicThumb} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="Chernobyl" component={Chernobyl} durationInFrames={chernobyl.totalFrames} fps={FPS} width={W} height={H} />
    <Composition id="ChernobylThumb" component={ChernobylThumb} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="Cropsey" component={Cropsey} durationInFrames={cropsey.totalFrames} fps={FPS} width={W} height={H} />
    <Composition id="CropseyThumb" component={CropseyThumb} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="Watcher" component={Watcher} durationInFrames={watcher.totalFrames} fps={FPS} width={W} height={H} />
    <Composition id="WatcherThumb" component={WatcherThumb} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="Pompeii" component={Pompeii} durationInFrames={pompeii.totalFrames} fps={FPS} width={W} height={H} />
    <Composition id="PompeiiThumb" component={PompeiiThumb} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="Bhopal" component={Bhopal} durationInFrames={bhopal.totalFrames} fps={FPS} width={W} height={H} />
    <Composition id="BhopalThumb" component={BhopalThumb} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="Kursk" component={Kursk} durationInFrames={kursk.totalFrames} fps={FPS} width={W} height={H} />
    <Composition id="KurskThumb" component={KurskThumb} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="Yuba" component={Yuba} durationInFrames={yuba.totalFrames} fps={FPS} width={W} height={H} />
    <Composition id="YubaThumb" component={YubaThumb} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="Springfield" component={Springfield} durationInFrames={springfield.totalFrames} fps={FPS} width={W} height={H} />
    <Composition id="SpringfieldThumb" component={SpringfieldThumb} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="Roanoke" component={Roanoke} durationInFrames={roanoke.totalFrames} fps={FPS} width={W} height={H} />
    <Composition id="RoanokeThumb" component={RoanokeThumb} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="Cyclops" component={Cyclops} durationInFrames={cyclops.totalFrames} fps={FPS} width={W} height={H} />
    <Composition id="CyclopsThumb" component={CyclopsThumb} durationInFrames={1} fps={FPS} width={W} height={H} />
      <Composition id="Earhart" component={Earhart} durationInFrames={earhart.totalFrames} fps={FPS} width={W} height={H} />
      <Composition id="EarhartThumb" component={EarhartThumb} durationInFrames={1} fps={FPS} width={W} height={H} />
      <Composition id="Hindenburg" component={Hindenburg} durationInFrames={hindenburg.totalFrames} fps={FPS} width={W} height={H} />
      <Composition id="TitanicDead" component={TitanicDead} durationInFrames={titanicdead.totalFrames} fps={FPS} width={W} height={H} />
      <Composition id="Lockerbie" component={Lockerbie} durationInFrames={lockerbie.totalFrames} fps={FPS} width={W} height={H} />
      <Composition id="Hiroshima" component={Hiroshima} durationInFrames={hiroshima.totalFrames} fps={FPS} width={W} height={H} />
      <Composition id="PearlHarbor" component={PearlHarbor} durationInFrames={pearlharbor.totalFrames} fps={FPS} width={W} height={H} />
      <Composition id="Onoda" component={Onoda} durationInFrames={onoda.totalFrames} fps={FPS} width={W} height={H} />
      <Composition id="Shackleton" component={Shackleton} durationInFrames={shackleton.totalFrames} fps={FPS} width={W} height={H} />
      <Composition id="Apollo13" component={Apollo13} durationInFrames={apollo13.totalFrames} fps={FPS} width={W} height={H} />
      <Composition id="Apollo13Illus" component={Apollo13Illus} durationInFrames={ILLUS_FRAMES} fps={FPS} width={W} height={H} />
      <Composition id="Truce" component={Truce} durationInFrames={truce.totalFrames} fps={FPS} width={W} height={H} />
      <Composition id="Alcatraz2" component={Alcatraz2} durationInFrames={alcatraz2.totalFrames} fps={FPS} width={W} height={H} />
      <Composition id="Joughin" component={Joughin} durationInFrames={joughin.totalFrames} fps={FPS} width={W} height={H} />
      <Composition id="Birdman" component={Birdman} durationInFrames={birdman.totalFrames} fps={FPS} width={W} height={H} />
      <Composition id="Battle" component={Battle} durationInFrames={battle.totalFrames} fps={FPS} width={W} height={H} />
      <Composition id="Scott" component={Scott} durationInFrames={scott.totalFrames} fps={FPS} width={W} height={H} />
      <Composition id="Colton" component={Colton} durationInFrames={colton.totalFrames} fps={FPS} width={W} height={H} />
      <Composition id="Apollo8" component={Apollo8} durationInFrames={apollo8.totalFrames} fps={FPS} width={W} height={H} />
      <Composition id="Jfk" component={Jfk} durationInFrames={jfk.totalFrames} fps={FPS} width={W} height={H} />
    <Composition id="Andes" component={Andes} durationInFrames={andes.totalFrames} fps={FPS} width={W} height={H} />
    <Composition id="Hitler" component={Hitler} durationInFrames={hitler.totalFrames} fps={FPS} width={W} height={H} />
    <Composition id="Stalin" component={Stalin} durationInFrames={stalin.totalFrames} fps={FPS} width={W} height={H} />
    <Composition id="Lincoln" component={Lincoln} durationInFrames={lincoln.totalFrames} fps={FPS} width={W} height={H} />
    <Composition id="Diana" component={Diana} durationInFrames={diana.totalFrames} fps={FPS} width={W} height={H} />
    <Composition id="Challenger" component={Challenger} durationInFrames={challenger.totalFrames} fps={FPS} width={W} height={H} />
    <Composition id="Bunker" component={Bunker} durationInFrames={bunker.totalFrames} fps={FPS} width={W} height={H} />
    <Composition id="Rommel" component={Rommel} durationInFrames={rommel.totalFrames} fps={FPS} width={W} height={H} />
    <Composition id="MH370b" component={MH370b} durationInFrames={mh370b.totalFrames} fps={FPS} width={W} height={H} />
    <Composition id="DBCooper2" component={DBCooper2} durationInFrames={dbcooper2.totalFrames} fps={FPS} width={W} height={H} />
    <Composition id="MH370c" component={MH370c} durationInFrames={mh370c.totalFrames} fps={FPS} width={W} height={H} />
    <Composition id="MH370cThumb" component={MH370cThumb} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="MH370bThumb" component={MH370bThumb} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="Elvis" component={Elvis} durationInFrames={elvis.totalFrames} fps={FPS} width={W} height={H} />
    <Composition id="Kuan" component={Kuan} durationInFrames={kuan.totalFrames} fps={FPS} width={W} height={H} />
    <Composition id="KuanThumb" component={KuanThumb} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="LaashThumb" component={LaashThumb} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="Cab" component={Cab} durationInFrames={cab.totalFrames} fps={FPS} width={W} height={H} />
    <Composition id="CabThumb" component={CabThumb} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="ApnaCallThumb" component={ApnaCallThumb} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="Laash" component={Laash} durationInFrames={laash.totalFrames} fps={FPS} width={W} height={H} />
    <Composition id="ApnaCall" component={ApnaCall} durationInFrames={apnacall.totalFrames} fps={FPS} width={W} height={H} />
    <Composition id="LighthouseThumb" component={LighthouseThumb} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="Lighthouse" component={Lighthouse} durationInFrames={lighthouse.totalFrames} fps={FPS} width={W} height={H} />
    <Composition id="Napoleon" component={Napoleon} durationInFrames={napoleon.totalFrames} fps={FPS} width={W} height={H} />
      <Composition id="HorrorTest" component={HorrorTest} durationInFrames={HORROR_FRAMES} fps={30} width={1920} height={1080} />
      {Object.keys(COVERS).map((id) => (
        <Composition key={id} id={`Cover${id}`} component={SeriesCover} defaultProps={{id}} durationInFrames={1} fps={FPS} width={W} height={H} />
      ))}
    <Composition id="Chapo" component={Chapo} durationInFrames={chapo.totalFrames} fps={FPS} width={W} height={H} />
    <Composition id="ChapoThumb" component={ChapoThumb} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="Aquiry" component={Aquiry} durationInFrames={aquiry.totalFrames} fps={FPS} width={1920} height={1080} />
    <Composition id="AquiryThumb" component={AquiryThumb} durationInFrames={1} fps={FPS} width={1920} height={1080} />
    <Composition id="AquiryTeaser" component={AquiryTeaser} durationInFrames={TEASER_FRAMES} fps={FPS} width={1080} height={1920} />
    <Composition id="Magee" component={Magee} durationInFrames={magee.totalFrames} fps={FPS} width={W} height={H} />
    <Composition id="MageeThumb" component={MageeThumb} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="Isdal" component={Isdal} durationInFrames={isdal.totalFrames} fps={FPS} width={W} height={H} />
    <Composition id="IsdalThumb" component={IsdalThumb} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="Gone" component={Gone} durationInFrames={gone.totalFrames} fps={FPS} width={1920} height={1080} />
    <Composition id="GoneThumb" component={GoneThumb} durationInFrames={1} fps={FPS} width={1280} height={720} />
    <Composition id="GoneClipBg" component={GoneClipBg} durationInFrames={200} fps={FPS} width={1920} height={1080} defaultProps={{i: 0}} />
    <Composition id="Economist" component={Economist} durationInFrames={economist.totalFrames} fps={FPS} width={W} height={H} />
    <Composition id="Alcatraz" component={Alcatraz} durationInFrames={alcatraz.totalFrames} fps={FPS} width={W} height={H} />
    <Composition id="Dyatlov" component={Dyatlov} durationInFrames={dyatlov.totalFrames} fps={FPS} width={W} height={H} />
    <Composition id="Coffee" component={Coffee} durationInFrames={coffee.totalFrames} fps={FPS} width={W} height={H} />
  </>
);

registerRoot(Root);
