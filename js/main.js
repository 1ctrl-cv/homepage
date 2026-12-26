var iUp = (function () {
	var t = 0,
		d = 150,
		clean = function () {
			t = 0;
		},
		up = function (e) {
			setTimeout(function () {
				$(e).addClass("up")
			}, t);
			t += d;
		},
		down = function (e) {
			$(e).removeClass("up");
		},
		toggle = function (e) {
			setTimeout(function () {
				$(e).toggleClass("up")
			}, t);
			t += d;
		};
	return {
		clean: clean,
		up: up,
		down: down,
		toggle: toggle
	}
})();

// 读取 sessionStorage，存储被禁用时返回 null
function readSession(key) {
	try {
		return sessionStorage.getItem(key);
	} catch (err) {
		return null;
	}
}

// 写入 sessionStorage，存储被禁用时静默忽略
function writeSession(key, value) {
	try {
		sessionStorage.setItem(key, value);
	} catch (err) {
		// 忽略
	}
}

function setPanelBackground($panel, imgUrl) {
	var url = "https://www.bing.com" + imgUrl;
	$panel.css("background", "url('" + url + "') center center no-repeat #666");
	$panel.css("background-size", "cover");
}

// 背景图：优先使用 sessionStorage 缓存，首次访问时请求接口
function initBackground() {
	var apiUrl = 'https://realwds-api.vercel.app/bing?count=8';
	var $panel = $('#panel');
	var imgUrls = null;
	var index = parseInt(readSession("index"), 10);

	try {
		imgUrls = JSON.parse(readSession("imgUrls"));
	} catch (err) {
		imgUrls = null;
	}
	if (!Array.isArray(imgUrls) || imgUrls.length === 0) {
		imgUrls = null;
	}
	if (isNaN(index) || index < 0) {
		index = 0;
	}

	if (imgUrls === null) {
		$.ajax({
			url: apiUrl,
			dataType: "json",
			timeout: 8000
		}).done(function (result) {
			var images = result && result.data && result.data.images;
			if (!Array.isArray(images) || images.length === 0) {
				return;
			}
			var urls = [];
			for (var i = 0; i < images.length; i++) {
				if (images[i] && typeof images[i].url === "string") {
					urls.push(images[i].url);
				}
			}
			if (urls.length === 0) {
				return;
			}
			setPanelBackground($panel, urls[0]);
			writeSession("imgUrls", JSON.stringify(urls));
			writeSession("index", 0);
		}).fail(function (err) {
			console.warn("壁纸接口请求失败：", err && err.statusText);
		});
	} else {
		index = (index + 1) % imgUrls.length;
		setPanelBackground($panel, imgUrls[index]);
		writeSession("index", index);
	}
}

$(document).ready(function () {

	// 获取一言
	fetch('https://v1.hitokoto.cn').then(function (res) {
		if (!res.ok) {
			throw new Error('hitokoto 请求失败：' + res.status);
		}
		return res.json();
	}).then(function (e) {
		$('#description').html(e.hitokoto + "<br/> -「<strong>" + e.from + "</strong>」")
	}).catch(function (err) {
		console.error(err);
	})

	// 背景图异常不应影响后面的入场动画与头像显示
	try {
		initBackground();
	} catch (err) {
		console.error(err);
	}

	$(".iUp").each(function (i, e) {
		iUp.up(e);
	});

	var avatar = document.querySelector(".js-avatar");
	if (avatar) {
		if (avatar.complete && avatar.naturalWidth > 0) {
			avatar.classList.add("show");
		} else {
			avatar.onload = function () {
				avatar.classList.add("show");
			};
		}
	}
});
