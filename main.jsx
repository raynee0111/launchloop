import React from 'react';
import {createRoot} from 'react-dom/client';
import LaunchLoop from './LaunchLoop.jsx';
class Boundary extends React.Component {
 state={failed:false};static getDerivedStateFromError(){return {failed:true}}
 render(){return this.state.failed?<main style={{padding:32,fontFamily:'system-ui'}}><h1>LaunchLoop could not render this view.</h1><p>Reload to retry. Your browser-local data has not been deleted.</p><button onClick={()=>location.reload()}>Reload</button></main>:this.props.children}
}
createRoot(document.getElementById('root')).render(<Boundary><LaunchLoop/></Boundary>);
