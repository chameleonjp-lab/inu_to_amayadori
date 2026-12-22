const paths={
 share:'<path d="M12 15V2m0 0L7.5 6.5M12 2l4.5 4.5M7 10H5a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2h-2"/>',
 volume:'<path d="M3 9h4l5-4v14l-5-4H3zM16 9q3 3 0 6M18.75 5.75q6 6.25 0 12.5"/>',
 mute:'<path d="M3 9h4l5-4v14l-5-4H3zM16 9l6 6m-6 0 6-6"/>',
 settings:'<circle cx="12" cy="12" r="3.2"/><path d="M10 2h4l.6 2.3 2.1.9 2.1-1.1 2.6 3.4-1.5 1.9.4 2.2 2.1 1.2-1 4-2.4.1-1.6 1.8.3 2.1-3.8 1.5-1.3-1.9h-2l-1.4 1.7-3.8-1.8.4-2.2-1.2-1.6-2.5-.3-.7-4.1 2.2-1.1.6-2-1.4-2 2.9-3 2 1.1 1.7-.8Z" transform="translate(1 1) scale(.92)"/>',
 book:'<path d="M12 6C9.5 4.1 6.5 4 2 5v14c3.4-1 7.2-1 10 1 2.8-2 6.6-2 10-1V5C17.5 4 14.5 4.1 12 6Zm0 0v14"/>',
 help:'<circle cx="12" cy="12" r="9.5"/><path d="M9 9a3 3 0 1 1 4.6 2.6Q12 12.3 12 14m0 3h.01"/>',
 close:'<path d="M5 5l14 14M5 19 19 5"/>',
 log:'<path d="M3 6h18M3 12h13M3 18h16"/>',
 lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2"/>',
 wipe:'<path d="M3 8q0-4 4-4h11q3 0 3 4v10H8V7a2.5 2.5 0 0 0-5 0v8h5m0-1h13M11 18v2m3-2v2m3-2v2"/>',
 rice:'<path d="M8 5q4-5 8 0l5 9q3.5 7-4 7H7q-7.5 0-4-7ZM9 20v-7h6v7"/>',
 tea:'<path d="M4 10h16c0 5-2 8-5 9H9c-3-1-5-4-5-9Zm5 11h6M9 7c2-2-2-3 0-5m6 5c2-2-2-3 0-5"/>'
};
const ico=name=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+paths[name]+'</svg>';
const btn=(id,txt,cls='outline')=>'<button type="button" class="'+cls+'" id="'+id+'">'+txt+'</button>';
const bind=(id,fn)=>$(id).onclick=fn;
