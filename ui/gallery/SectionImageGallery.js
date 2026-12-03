import {useRestApi} from "../../api/RestApi";
import React, {useEffect, useRef, useState} from "react";
import {useSiteContext} from "../content/Site";
import {Swiper, SwiperSlide} from "swiper/react";
import './SectionImageGallery.css';
import {Autoplay, EffectFade, Virtual} from "swiper/modules";
import 'swiper/css/effect-fade';

export default function SectionImageGallery({sectionData, onSwiper}) {

  // imports
  const {Galleries, Sites} = useRestApi();
  const {showErrorAlert} = useSiteContext();

  // states
  const [gallery, setGallery] = useState(/** @type GalleryData */null);
  const [gallerySite, setGallerySite] = useState(/** @type SiteData */null);
  const [galleryPhotos, setGalleryPhotos] = useState(/** @type [PhotoData] */null);

  const apiRef = useRef(/** @type {DropFunctions} */ null);
  const swiperRef = useRef(/** @type {Swiper} */ null);
  const swiperElementRef = useRef(/** @type {Element} */ null);

  useEffect(() => {
    if (sectionData?.GalleryID && !gallery) {
      // load gallery
      Galleries.getGallery(sectionData.GalleryID)
        .then(result => {
          setGallery(result);
        })
        .catch(err => showErrorAlert(`Error loading gallery.`, err));
    }
  }, [sectionData, gallery, setGallery, Galleries, showErrorAlert]);

  useEffect(() => {
    if (gallery && !gallerySite) {
      // load gallery site
      Sites.getSite(gallery.SiteID)
        .then(result => {
          setGallerySite(result);
        })
        .catch(err => showErrorAlert(`Error loading gallery site.`, err));
    }
  }, [gallery, gallerySite, Sites, setGallerySite, showErrorAlert]);

  useEffect(() => {
    if (!galleryPhotos && gallery && sectionData?.GalleryID) {
      // load photos
      Galleries.getPhotos(sectionData.GalleryID).then(result => {
        if (gallery?.RandomizeOrder) {
          result = result.sort(() => Math.random() - 0.5);
        }
        setGalleryPhotos(result);
      }).catch(err => showErrorAlert(`Error loading photos.`, err));
    }
  }, [gallery, sectionData, galleryPhotos, setGalleryPhotos, Galleries, showErrorAlert]);

  function handlePhotosAdded(photos) {
    setGalleryPhotos([galleryPhotos, ...photos]);
  }

  return <>
    <div
      className={'SectionImageGallery'}
      style={{
        aspectRatio: sectionData.ImageAspectRatio,
        backgroundImage: gallerySite && sectionData && `url(${gallerySite.SiteRootUrl}/images/${sectionData.SectionImage})`,
        backgroundSize: 'cover',
      }}
      onDragEnter={apiRef.current?.onDragEnter}
    >
      {gallerySite && galleryPhotos && <Swiper
        ref={swiperElementRef}
        resizeObserver={true}
        key={galleryPhotos?.length || 0} /* triggers re-render when list length changes */
        className={'SectionImageGallerySwiper'}
        style={{
          aspectRatio: sectionData.ImageAspectRatio,
          opacity: 0 // initially hidden
        }}
        modules={[Virtual, Autoplay, EffectFade]}
        speed={2000}
        loop={true}
        autoplay={{
          delay: 3000,
          disableOnInteraction: false
        }}
        effect="fade"
        fadeEffect={{
          crossFade: false,
        }}
        virtual={{
          enabled: true,
          addSlidesBefore: 1,
          addSlidesAfter: 1,
        }}
        onSwiper={(s) => {
          swiperRef.current = s;
          s.autoplay.stop();
          onSwiper?.(s);
        }}
        onAfterInit={() => {
          // avoid initial layout weirdness and fade in smoothly
          setTimeout(() => {
            swiperElementRef.current.animate(
              [
                {opacity: 0}, // start
                {opacity: 1}  // end
              ],
              {
                duration: 2000,     // milliseconds
                easing: 'ease-in-out',
                fill: 'forwards'   // keeps opacity at 1 when done
              }
            );
            // start autoplay after showing first slide for 5 seconds
            setTimeout(() => {
              swiperRef.current.slideNext();
              swiperRef.current.autoplay?.start();
            }, 5000)
          }, sectionData.SectionImage ? 5000 : 2000)
        }}
      >
        {gallerySite && galleryPhotos?.map((photo) =>
          <SwiperSlide key={photo.PhotoID}>
            <img
              className={'SectionImageGalleryImage'}
              src={photo.PhotoFile ? `${gallerySite.SiteRootUrl}/${photo.PhotoFile}` : `${gallerySite.SiteRootUrl}/images/gallery/${photo.SubDirectory.toString().padStart(3, '0')}/${photo.PhotoLarge}`}
              alt={photo.PhotoDescription}
            />
          </SwiperSlide>
        )}
      </Swiper>}
    </div>
  </>
}