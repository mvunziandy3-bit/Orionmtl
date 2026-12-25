
window.__orionSyncState=()=>{window.__orionCurrentPage=current;window.__orionPageTotal=pages.length};
window.__orionRestoreImages=(files,urls,index)=>{sourceFiles=files;pages=urls;current=index;draw()};
const __orionOldDraw=draw;draw=function(){const r=__orionOldDraw.apply(this,arguments);window.__orionSyncState();return r};
const __orionOldNavigate=navigate;navigate=function(){const r=__orionOldNavigate.apply(this,arguments);window.__orionSyncState();return r};
window.__orionSyncState();
