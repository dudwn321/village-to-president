import React from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.jsx';
import './style.css';
import './mobile.css';

class AppErrorBoundary extends React.Component {
 constructor(props){super(props);this.state={error:null};}
 static getDerivedStateFromError(error){return {error};}
 componentDidCatch(error,info){console.error('Game render error:',error,info);}
 render(){
  if(this.state.error)return <main style={{maxWidth:520,minHeight:'100vh',margin:'0 auto',padding:24,background:'#101827',color:'#f1f3f7',fontFamily:'system-ui'}}>
   <h2 style={{color:'#e8c77e'}}>화면을 불러오는 중 오류가 발생했습니다.</h2>
   <p>게임 데이터 또는 화면 구성 요소에서 문제가 발생했습니다. 저장 데이터는 자동으로 삭제하지 않았습니다.</p>
   <pre style={{whiteSpace:'pre-wrap',overflowWrap:'anywhere',padding:12,background:'#1b2739',borderRadius:8,color:'#ffcf9b'}}>{String(this.state.error?.message||this.state.error)}</pre>
   <button onClick={()=>location.reload()} style={{padding:'12px 18px',borderRadius:8,border:0,background:'#e6c47e',fontWeight:700}}>새로고침</button>
  </main>;
  return this.props.children;
 }
}
createRoot(document.getElementById('root')).render(<React.StrictMode><AppErrorBoundary><App/></AppErrorBoundary></React.StrictMode>);
