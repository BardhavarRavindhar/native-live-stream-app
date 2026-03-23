import {SafeAreaView, StyleSheet, Text, View} from 'react-native';
import React from 'react';
import {WebView} from 'react-native-webview';
import {useSelector} from 'react-redux';
const ParticipantWebView = () => {
  const userData = useSelector(state => state.auth.userData);

  let userId = userData.data._id;

  if (userData === undefined) {
    return;
  }
  return (
    <SafeAreaView style={{flex: 1}}>
      <WebView
        style={{flex: 1}}
        source={{
          uri: `https://admin-fi-erp.fiellements.com/${userId}`,
        }}
        mediaPlaybackRequiresUserAction={true} //video autoplay
      />
    </SafeAreaView>
  );
};

export default ParticipantWebView;

const styles = StyleSheet.create({});
