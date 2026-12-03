import {Swiper, SwiperSlide} from "swiper/react";
import {Autoplay, EffectFade, Navigation, Virtual} from "swiper/modules";
import React, {useCallback, useRef, useState} from "react";
import {BsChevronLeft, BsChevronRight, BsFullscreen, BsFullscreenExit, BsPause, BsPlay} from "react-icons/bs";
import 'swiper/css';
import 'swiper/css/effect-fade';
import Fullscreen, {fixSwiperLayout} from "../../util/Fullscreen";
import {createPortal} from "react-dom";

export default function Gallery({gallerySite, galleryPhotos, onPhotoChanged}) {

  // states
  const [isPlaying, setPlaying] = useState(false);
  const [fullscreenApi, setFullscreenApi] = useState(/** @type FullscreenApi */ null);
  const [portalHost, setPortalHost] = useState(/** @type HTMLDivElement */ null);

  // refs
  const swiperRef = useRef(null);

  function handleSwiper(s) {
    // initial callback to set swiper
    s.autoplay.stop(); // make autoplay initially paused
    swiperRef.current = s;
  }

  function handleSlideChange(s) {
    // update current photo on slide changes
    onPhotoChanged?.(galleryPhotos[s.realIndex]);
  }

  function togglePlayback() {
    if (isPlaying) {
      swiperRef.current?.autoplay.stop();
      setPlaying(false);
    } else {
      swiperRef.current?.slideNext();
      swiperRef.current?.autoplay.start();
      setPlaying(true)
    }
  }

  const handleFullscreenChange = useCallback(() => {
    if (swiperRef.current) {
      fixSwiperLayout(swiperRef.current);
    }
  }, [swiperRef]);

  return <Fullscreen
    onApi={setFullscreenApi}
    onPortalHost={setPortalHost}
    className={'GalleryFrame'}
    onFullscreenChange={handleFullscreenChange}
  >
    {portalHost && createPortal(<>
      <Swiper
        modules={[Virtual, Autoplay, Navigation, EffectFade]}
        effect="fade"
        fadeEffect={{
          crossFade: true
        }}
        allowTouchMove={false}
        speed={600}
        onSlideChange={handleSlideChange}
        slidesPerView={1}
        virtual={{
          enabled: true,
          addSlidesBefore: 2,
          addSlidesAfter: 2,
        }}
        navigation={{
          prevEl: '.GalleryArrowLeft',
          nextEl: '.GalleryArrowRight',
          disabledClass: 'GalleryNavigationDisabled'
        }}
        className={`GallerySwiper${isPlaying && ' Autoplay'}`}
        autoplay={{
          delay: 3000,
          loop: true,
        }}
        onSwiper={handleSwiper}
        observer={true}
        observeParents={true}
        observeSlideChildren={true}
      >
        {gallerySite && galleryPhotos?.map((photo, index) =>
          <SwiperSlide key={photo.PhotoID} virtualIndex={index} className="GallerySlide">
            <img
              className={'GalleryPhoto'}
              src={photo.PhotoFile ? `${gallerySite.SiteRootUrl}/${photo.PhotoFile}` : `${gallerySite.SiteRootUrl}/images/gallery/${photo.SubDirectory.toString().padStart(3, '0')}/${photo.PhotoLarge}`}
              alt={photo.PhotoDescription}
            />
          </SwiperSlide>
        )}
        <BsChevronLeft
          role={'button'}
          className={'GalleryNavigationControl GalleryArrowLeft'}
        />
        <BsChevronRight
          role={'button'}
          className={'GalleryNavigationControl GalleryArrowRight'}
        />
      </Swiper>
      {swiperRef.current?.autoplay.running ?
        <BsPause
          className={'GalleryNavigationControl GalleryPause'}
          role={'button'}
          onClick={togglePlayback}
        />
        :
        <BsPlay
          className={'GalleryNavigationControl GalleryPlay'}
          role={'button'}
          onClick={togglePlayback}
        />
      }
      {fullscreenApi && <>
        {fullscreenApi.isFullscreen ?
          <BsFullscreenExit
            className={'GalleryNavigationControl GalleryFullscreen'}
            role={'button'}
            onClick={fullscreenApi.exitFullscreen}
          />
          :
          <BsFullscreen
            className={'GalleryNavigationControl GalleryFullscreen'}
            role={'button'}
            onClick={fullscreenApi.requestFullscreen}
          />
        }
      </>}
    </>, portalHost)}
  </Fullscreen>
}