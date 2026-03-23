import {StyleSheet, Text, View} from 'react-native';
import React from 'react';
import {RTCView} from 'react-native-webrtc';

const LocalStreamView = ({isVideo, localStream, userName}) => {
  return (
    <>
      {isVideo && localStream ? (
        <RTCView
          mirror={true}
          style={styles.videoContainer}
          objectFit="cover"
          streamURL={localStream.toURL()}
        />
      ) : (
        <View style={styles.nameContainer}>
          <Text style={styles.name}>{userName.toUpperCase()}</Text>
        </View>
      )}
    </>
  );
};

export default LocalStreamView;

const styles = StyleSheet.create({
  videoContainer: {
    width: '100%',
    height: '100%',
    backgroundColor: 'orange',
  },
  nameContainer: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: 'gold',
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: {
    color: 'white',
    fontSize: 30,
    fontWeight: '900',
  },
});
