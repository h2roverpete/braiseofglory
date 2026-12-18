import {Tab, Tabs} from "react-bootstrap";
import GuestManagement from "./GuestManagement";
import GuestBookFields from "./GuestBookFields";
import FormEditor from "../editor/FormEditor";

export default function GuestBookAdminPanel({guestBookId}) {
  return <div className={'Editor'}>
    <Tabs defaultActiveKey="search">
      <Tab eventKey={'search'} title={'Guests'} className={'p-2 border border-top-0'} style={{minHeight: '200px'}}>
        <h5>Guest List</h5>
        <GuestManagement guestBookId={guestBookId}/>
      </Tab>
      <Tab eventKey={'config'} title={'Configuration'} className={'p-2 border border-top-0'}>
        <h5>Guest Book Configuration</h5>
        <FormEditor>
          <GuestBookFields guestBookId={guestBookId}/>
        </FormEditor>
      </Tab>
    </Tabs>
  </div>
}