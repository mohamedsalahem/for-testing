function play_video(url) {
	document.body.insertAdjacentHTML('beforeend',
		'<div class="videoMask" onclick="close_video(this)">'+
			'<div class="videoPopup">'+
				'<i class="icon-annuler"></i>'+
				'<video controls autoplay>'+
					'<source src="'+url+'" type="video/mp4"></source>'+
					'<source src="'+url.replace("mp4","webm")+'" type="video/webm"></source>'+
				'</video>'+
			'</div>'+
		'</div>'
	);
}

function close_video(dom) {
	dom.parentElement.removeChild(dom);
}

function play_video_tendance(url, url2) {
	document.body.insertAdjacentHTML('beforeend',
		'<div class="videoMask" onclick="close_video(this);">'+
			'<div class="videoPopup" onclick="location.href = \''+url2+'\';">'+
				'<i class="icon-annuler"></i>'+
				'<video controls autoplay>'+
					'<source src="'+url+'" type="video/mp4"></source>'+
					'<source src="'+url.replace("mp4","webm")+'" type="video/webm"></source>'+
				'</video>'+
			'</div>'+
		'</div>'
	);
}
