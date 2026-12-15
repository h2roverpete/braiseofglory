import {BsPersonCircle} from "react-icons/bs";
import React, {useEffect, useState} from "react";
import {useAuth} from "../../auth/AuthProvider";
import {useLocation, useNavigate} from "react-router";
import {Nav} from "react-bootstrap";
import {Resource, Permission} from "../../auth/Permissions";
import {useRestApi} from "../../api/RestApi";
import {useSiteContext} from "./Site";

export default function UserMenu({buttonRef, onClose}) {

  const {isAuthenticated, currentUser} = useAuth();
  const navigate = useNavigate();
  const {siteData, showErrorAlert} = useSiteContext();
  const {hasPermission} = useAuth();
  const {SMS, Galleries, Livestreams, GuestBooks} = useRestApi();
  const location = useLocation();

  const [campaigns, setCampaigns] = useState(/** @type {[SMSCampaignData]} */ null);
  const [galleries, setGalleries] = useState(/** @type {[GalleryData]} */ null);
  const [livestreams, setLivestreams] = useState(/** @type {[LivestreamData]} */ null);
  const [guestBooks, setGuestBooks] = useState(/** @type {[GuestBookConfig]} */ null);

  const hasSmsPermission = hasPermission(Resource.SMS, Permission.SEND);
  const hasUserPermission = hasPermission(Resource.USERS, Permission.ADMIN);
  const hasGalleryPermission = hasPermission(Resource.GALLERY, Permission.ADD);
  const hasLivestreamPermission = hasPermission(Resource.LIVESTREAM, Permission.BROADCAST);
  const hasGuestBookPermission = hasPermission(Resource.GUESTBOOK, Permission.ADMIN);

  useEffect(() => {
    if (siteData && hasSmsPermission && !campaigns) {
      SMS.getSmsCampaignsForSite(siteData.SiteID).then((response) => {
        setCampaigns(response);
      }).catch((err) => {
        showErrorAlert(`Error getting messaging campaign list.`, err);
      })
    }
  }, [siteData, campaigns, setCampaigns, hasPermission, hasSmsPermission, SMS, showErrorAlert]);

  useEffect(() => {
    if (siteData && hasGalleryPermission && !galleries) {
      Galleries.getGalleriesForSite(siteData.SiteID).then((response) => {
        setGalleries(response);
      }).catch((err) => {
        showErrorAlert(`Error getting gallery list.`, err);
      })
    }
  }, [siteData, galleries, setGalleries, hasGalleryPermission, Galleries, showErrorAlert]);

  useEffect(() => {
    if (siteData && hasLivestreamPermission && !livestreams) {
      Livestreams.getLivestreamsForSite(siteData.SiteID).then((response) => {
        setLivestreams(response);
      }).catch((err) => {
        showErrorAlert(`Error getting livestream list.`, err);
      })
    }
  }, [siteData, livestreams, Livestreams, hasLivestreamPermission, setLivestreams, showErrorAlert]);

  useEffect(() => {
    if (siteData && hasGuestBookPermission && !guestBooks) {
      GuestBooks.getGuestBooksForSite(siteData.SiteID).then((response) => {
        setGuestBooks(response);
      }).catch((err) => {
        showErrorAlert(`Error getting guest book list.`, err);
      })
    }
  }, [siteData, guestBooks, GuestBooks, hasGuestBookPermission, setGuestBooks, showErrorAlert]);

  return (<>
    <div
      className="UserMenu button-group navbar-nav"
      ref={buttonRef}
    >
      <Nav.Link
        className={`NavLink d-flex align-items-center`}
        data-bs-toggle="dropdown"
      >
        <div className={`UserName pe-2`}>{currentUser?.UserName}</div>
        <BsPersonCircle size="20"/>
      </Nav.Link>
      <ul className="dropdown-menu dropdown-menu-end" style={{cursor: 'pointer', zIndex: 100}}>
        {isAuthenticated && (
          <li className={`dropdown-item ${location.pathname === '/admin/user' ? 'active' : ''}`} onClick={() => {
            navigate('/admin/user');
            onClose?.();
          }}>User Profile</li>
        )}
        {hasGalleryPermission && galleries?.length > 0 && <>
          {galleries.length === 1 ?
            <li className={`dropdown-item ${location.pathname.startsWith('/admin/galleries') ? 'active' : ''}`} onClick={() => {
              navigate(`/admin/galleries?galleryId=${galleries[0].GalleryID}`);
              onClose?.();
            }}>Manage Photo Gallery</li>
            :
            <li className={`dropdown-item ${location.pathname.startsWith('/admin/galleries') ? 'active' : ''}`} onClick={() => {
              navigate(`/admin/galleries`);
              onClose?.();
            }}>Manage Photo Galleries</li>
          }
        </>}
        {hasSmsPermission && campaigns?.length > 0 && <>
          {campaigns.length === 1 ?
            <li className={`dropdown-item ${location.pathname.startsWith('/admin/sms') ? 'active' : ''}`} onClick={() => {
              navigate(`/admin/sms?campaignId=${campaigns[0].SMSCampaignID}`);
              onClose?.();
            }}>Manage Messaging</li>
            :
            <li className={`dropdown-item ${location.pathname.startsWith('/admin/sms') ? 'active' : ''}`} onClick={() => {
              navigate(`/admin/sms`);
              onClose?.();
            }}>Manage Messaging</li>
          }
        </>}
        {hasLivestreamPermission && livestreams?.length > 0 && <>
          {livestreams.length === 1 ?
            <li className={`dropdown-item ${location.pathname.startsWith('/admin/livestreams') ? 'active' : ''}`} onClick={() => {
              navigate(`/admin/livestreams?livestreamId=${livestreams[0].LivestreamID}`);
              onClose?.();
            }}>Manage Livestream</li>
            :
            <li className={`dropdown-item ${location.pathname.startsWith('/admin/livestreams') ? 'active' : ''}`} onClick={() => {
              navigate(`/admin/livestreams `);
              onClose?.();
            }}>Manage Livestreams</li>
          }
        </>}
        {hasGuestBookPermission && guestBooks?.length > 0 && <>
          {guestBooks.length === 1 ?
              <li className={`dropdown-item ${location.pathname.startsWith('/admin/guestbooks') ? 'active' : ''}`} onClick={() => {
                navigate(`/admin/guestbooks?guestBookId=${guestBooks[0].GuestBookID}`);
                onClose?.();
              }}>Manage Guest Book</li>
            :
              <li className={`dropdown-item ${location.pathname.startsWith('/admin/guestbooks') ? 'active' : ''}`} onClick={() => {
                navigate(`/admin/guestbooks`);
                onClose?.();
              }}>Manage Guest Books</li>
          }
        </>}
        {hasUserPermission &&
          <li className={`dropdown-item ${location.pathname === '/admin/users' ? 'active' : ''}`} onClick={() => {
            navigate(`/admin/users`);
            onClose?.();
          }}>
            Manage Site Users
          </li>
        }
        {!isAuthenticated && (
          <li className={`dropdown-item`} onClick={() => {
            navigate('/login');
            onClose?.();
          }}>Log In</li>
        )}
        {isAuthenticated && (
          <li className={`dropdown-item`} onClick={() => {
            navigate('/logout');
            onClose?.();
          }}>Log Out</li>
        )}
      </ul>
    </div>
  </>);
}