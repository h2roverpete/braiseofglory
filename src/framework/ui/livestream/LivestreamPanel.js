import {
  Col,
  Row,
  Form,
  Tooltip,
  OverlayTrigger,
  Button, Tabs, Tab, Accordion,
} from "react-bootstrap";
import {BsCopy} from "react-icons/bs";
import {lazy, Suspense, useEffect, useRef, useState} from "react";
import EditorPanel from "../editor/EditorPanel";
import {useRestApi} from "../../api/RestApi";
import {useSiteContext} from "../content/Site";
import {useAuth} from "../../auth/AuthProvider";
import {Resource, Permission} from "../../auth/Permissions";
import FormEditor from "../editor/FormEditor";
import LivestreamSmsFields from "./LivestreamSmsFields";
import {useTouchContext} from "../../util/TouchProvider";
import LivestreamFields from "./LivestreamFields";
import LivestreamSettings from "./LivestreamSettings";

const IVSBroadcaster = lazy(() => import("./IVSBroadcaster"));
const LivestreamMediaList = lazy(() => import("./LivestreamMediaList"));
const LivestreamPlayerPanel = lazy(() => import("./LivestreamPlayerPanel"));

export default function LivestreamPanel({data, livestreamId, menuItems}) {

  const {Livestreams} = useRestApi();
  const {showErrorAlert} = useSiteContext();
  const {hasPermission} = useAuth();
  const {supportsHover} = useTouchContext();

  const [livestreamData, setLivestreamData] = useState(data);

  const buttonRef = useRef(null);

  const canBroadcast = hasPermission(Resource.LIVESTREAM, Permission.BROADCAST);
  const canAdmin = hasPermission(Resource.LIVESTREAM, Permission.ADMIN);
  const canEdit = hasPermission(Resource.PAGE, Permission.ADMIN);

  useEffect(() => {
    if (!livestreamData && livestreamId && Livestreams) {
      Livestreams.getLivestream(livestreamId).then(result => {
        setLivestreamData(result);
      }).catch(error => {
        showErrorAlert(error);
      })
    }
  }, [data, livestreamData, livestreamId, Livestreams, showErrorAlert]);

  return <>
    {livestreamData && <Suspense>
      {canBroadcast ?
        <div
          className={'Editor d-flex w-100 flex-column'}
          onMouseOver={() => {
            if (canEdit && supportsHover && buttonRef.current) {
              buttonRef.current.hidden = false;
            }
          }}
          onMouseOut={() => {
            if (canEdit && supportsHover && buttonRef.current) {
              buttonRef.current.hidden = true;
            }
          }}
        >
          <Tabs defaultActiveKey={'view'}>
            <Tab title={'View'} eventKey={'view'} className={'p-2 border border-top-0'} mountOnEnter>
              <Suspense><LivestreamPlayerPanel livestreamData={livestreamData}/></Suspense>
            </Tab>
            <Tab title={'Broadcast'} eventKey={'broadcast'} className={'p-2 border border-top-0'} mountOnEnter
                 unmountOnExit>
              <Suspense><IVSBroadcaster data={livestreamData}/></Suspense>
            </Tab>
            {canAdmin &&
              <Tab title={'Recordings'} eventKey={'recordings'} className={'p-2 border border-top-0'} mountOnEnter>
                <Suspense><LivestreamMediaList livestreamData={livestreamData}/></Suspense>
              </Tab>
            }
            {canAdmin &&
              <Tab title={'Streaming'} eventKey={'streaming'} className={'p-3 border border-top-0'} mountOnEnter>
                <h5>Streaming Configuration</h5>
                <Suspense><LivestreamSettings livestreamData={livestreamData}/></Suspense>
              </Tab>
            }
            {canAdmin &&
              <Tab title={'Settings'} eventKey={'settings'} className={'p-3 border border-top-0'} mountOnEnter>
                <h5>Livestream Settings</h5>
                <Suspense><FormEditor><LivestreamFields data={livestreamData}
                                                        siteId={livestreamData.SiteID}/></FormEditor></Suspense>
              </Tab>
            }
          </Tabs>
        </div>
        :
        <LivestreamPlayerPanel livestreamData={livestreamData}/>
      }
    </Suspense>
    }
  </>
    ;
}