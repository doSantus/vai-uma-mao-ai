import React,{useState} from 'react';
import {createRoot} from 'react-dom/client';
import {PreviewData} from './data';
import Login from '../../src/screens/LoginScreen';
import Search from '../../src/screens/SearchScreen';
import Favorites from '../../src/screens/FavoritesScreen';
import Profile from '../../src/screens/ProfileScreen';
import Details from '../../src/screens/ProviderDetailsScreen';
import Form from '../../src/screens/ProviderFormScreen';
import Onboarding from '../../src/screens/OnboardingScreen';
import Reset from '../../src/screens/ResetPasswordScreen';
const screens={Login,Busca:Search,Favoritos:Favorites,Perfil:Profile,ProviderDetails:Details,ProviderForm:Form,Onboarding,Reset};
function Preview(){
 const [screen,setScreen]=useState('Busca');const [width,setWidth]=useState(390);const [route,setRoute]=useState({params:{providerId:'preview-1'}});
 const Component=screens[screen];const navigation={navigate:(name,params)=>{setRoute({params:params||{providerId:'preview-1'}});setScreen(name)},goBack:()=>setScreen('Busca'),canGoBack:()=>true};
 return <><div className="toolbar"><strong>Prévia local · dados fictícios</strong><select aria-label="Tela" value={screen} onChange={e=>setScreen(e.target.value)}>{Object.keys(screens).map(s=><option key={s}>{s}</option>)}</select><select aria-label="Largura" value={width} onChange={e=>setWidth(+e.target.value)}>{[320,390,768].map(w=><option key={w} value={w}>{w}px</option>)}</select></div><div className="phone" style={{width,maxWidth:'100%'}}><PreviewData><div className="app"><Component key={screen} navigation={navigation} route={route}/></div>{['Busca','Favoritos','Perfil','ProviderDetails','ProviderForm'].includes(screen)&&<div className="tabs">{['Busca','Favoritos','Perfil'].map(s=><button key={s} onClick={()=>setScreen(s)}>{s}</button>)}</div>}</PreviewData></div></>;
}
createRoot(document.getElementById('root')).render(<Preview/>);
