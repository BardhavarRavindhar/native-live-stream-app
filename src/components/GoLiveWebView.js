import {SafeAreaView, StyleSheet, Text, View} from 'react-native';
import React, {useState} from 'react';
import {WebView} from 'react-native-webview';
import {useSelector} from 'react-redux';
import {IFRAME_URL} from '@env';
const GoLiveWebView = ({contentId, mainRoomName, isAudio, isFlip}) => {
  const [canGoBack, setCanGoBack] = useState(false);
  //console.log('contentIdcontentId', contentId, mainRoomName);
  const userData = useSelector(state => state.auth.userData);

  // let userId = userData.data._id;

  let isFlipCam = true;
  // if (userData === undefined) {
  //   return;
  // }
  return (
    <SafeAreaView style={{flex: 1}}>
      <WebView
        style={{flex: 1}}
        source={{
          uri: `${IFRAME_URL}/${userData?.data?._id}/${contentId}/${mainRoomName}/${isAudio}/${isFlipCam}`,
        }}
        mediaCapturePermissionGrantType="grant"
        userAgent="Mozilla/5.0 (Macintosh; Intel Mac OS X 13_4) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/114.0.0.0 Safari/537.36"
        startInLoadingState
        javaScriptEnabled
        domStorageEnabled
        cacheEnabled
        thirdPartyCookiesEnabled
        allowsProtectedMedia
        allowUniversalAccessFromFileURLs
        allowsInlineMediaPlayback
        mediaPlaybackRequiresUserAction={false}
        injectedJavaScript={`
    const videos = document.querySelectorAll('video');
    videos.forEach(video => {
      video.setAttribute('playsinline', '');
      video.setAttribute('webkit-playsinline', '');
    });
    true; // note: this is needed to signal that the script has been executed
  `}
      />
    </SafeAreaView>
  );
};

export default GoLiveWebView;

const styles = StyleSheet.create({});
