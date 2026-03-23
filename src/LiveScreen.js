import {
  Button,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import React, {useEffect, useRef, useState} from 'react';
import {io} from 'socket.io-client';
import {
  mediaDevices,
  RTCIceCandidate,
  RTCPeerConnection,
  RTCSessionDescription,
  RTCView,
} from 'react-native-webrtc';

const socket = io.connect('http://192.168.96.181:3000');
const configuration = {
  iceServers: [{urls: 'stun:stun.l.google.com:19302'}],
};

const LiveScreen = () => {
  const [cId, setCId] = useState('');
  const [jId, setJid] = useState('');
  const [initialScreen, setInitialScreen] = useState(true);
  const [localStream, setLocalStream] = useState(null);
  const [remoteStreams, setRemoteStreams] = useState(null);
  const peerConnections = useRef({}).current;
  const [isHost, setIsHost] = useState(false);
  const [isJoinerConnected, setIsJoinerConnected] = useState(false);

  const handleSubmit = () => {
    if (cId.length === 0) {
      Alert.alert('Enter Room Id');
      return;
    }
    setIsHost(true);
    setInitialScreen(false);
    startCall(cId);
  };

  const onJoin = () => {
    if (jId.length === 0) {
      Alert.alert('Enter Room Id');
      return;
    }
    setIsHost(false);
    setInitialScreen(false);
    joinRoom(jId);
  };

  const handleLeave = () => {
    if (localStream) {
      localStream.getTracks().forEach(track => track.stop());
      setLocalStream(null);
    }
    if (remoteStreams) {
      remoteStreams.getTracks().forEach(track => track.stop());
      setRemoteStreams(null);
    }
    Object.values(peerConnections).forEach(pc => pc.close());
    Object.keys(peerConnections).forEach(key => {
      delete peerConnections[key];
    });
    socket.emit('leave');
    setIsJoinerConnected(false);
  };

  const onLeave = () => {
    setInitialScreen(true);
    setCId('');
    setJid('')
    handleLeave();
  };

  useEffect(() => {
    socket.on('offer', async data => {
      if (!isHost) {
        const pc = createPeerConnection(data.from);
        await pc.setRemoteDescription(new RTCSessionDescription(data.offer));
        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);
        socket.emit('answer', {answer, to: data.from});
      }
    });

    socket.on('answer', async data => {
      const pc = peerConnections[data.from];
      if (pc) {
        await pc.setRemoteDescription(new RTCSessionDescription(data.answer));
      }
    });

    socket.on('candidate', async data => {
      const pc = peerConnections[data.from];
      if (pc) {
        const candidate = new RTCIceCandidate(data.candidate);
        await pc.addIceCandidate(candidate);
      }
    });

    socket.on('user-joined', async userId => {
      setIsJoinerConnected(true);
      if (isHost) {
        const pc = createPeerConnection(userId);
        localStream.getTracks().forEach(track => {
          pc.addTrack(track, localStream);
        });
        const offer = await pc.createOffer();
        await pc.setLocalDescription(offer);
        socket.emit('offer', {offer, to: userId});
      }
    });

    socket.on('user-left', userId => {
      if (peerConnections[userId]) {
        peerConnections[userId].close();
        delete peerConnections[userId];
        setRemoteStreams(updatedStreams);
      }
      setIsJoinerConnected(false);
    });

    return () => {
      socket.off('offer');
      socket.off('answer');
      socket.off('candidate');
      socket.off('user-joined');
      socket.off('user-left');
      handleLeave();
    };
  }, []);

  const createPeerConnection = userId => {
    const pc = new RTCPeerConnection(configuration);
    pc.ontrack = event => {
      const [stream] = event.streams;
      setRemoteStreams(stream);
    };
    pc.onicecandidate = event => {
      if (event.candidate) {
        socket.emit('candidate', {candidate: event.candidate, to: userId});
      }
    };
    peerConnections[userId] = pc;
    return pc;
  };

  const startCall = async roomId => {
    socket.emit('join', roomId);
    const stream = await mediaDevices.getUserMedia({video: true, audio: true});
    setLocalStream(stream);
  };

  const joinRoom = roomId => {
    socket.emit('join', roomId);
  };

  return (
    <>
      {initialScreen ? (
        <View style={styles.container}>
          <TextInput
            style={styles.input}
            placeholder="Enter Room Id"
            placeholderTextColor="#000000"
            value={cId}
            onChangeText={text => setCId(text)}
          />
          <TextInput
            style={styles.input}
            placeholder="Join Room Id"
            placeholderTextColor="#000000"
            value={jId}
            onChangeText={text => setJid(text)}
          />
          <View style={styles.buttonContainer}>
            <TouchableOpacity style={styles.button} onPress={handleSubmit}>
              <Text>Host</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.button} onPress={onJoin}>
              <Text>Join</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <>
          <View style={styles.streamContainer}>
            {localStream && (
              <RTCView
                streamURL={localStream.toURL()}
                style={isJoinerConnected ? styles.splitStream : styles.fullStream}
                objectFit="cover"
              />
            )}
            {remoteStreams && (
              <RTCView
                streamURL={remoteStreams.toURL()}
                style={isJoinerConnected ? styles.splitStream : styles.fullStream}
                objectFit="cover"
              />
            )}
          </View>
          <TouchableOpacity onPress={onLeave} style={styles.leave}>
            <Text style={styles.text}>Leave</Text>
          </TouchableOpacity>
        </>
      )}
    </>
  );
};

export default LiveScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'pink',
  },
  input: {
    height: 50,
    backgroundColor: 'white',
    marginHorizontal: 16,
    marginVertical: 10,
    paddingHorizontal: 8,
    borderWidth: 1,
    borderRadius: 5,
    borderColor: '#00000',
    color: '#000000',
  },
  buttonContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
  },
  button: {
    paddingHorizontal: 40,
    backgroundColor: 'skyblue',
    paddingVertical: 10,
    borderRadius: 5,
    marginHorizontal: 5,
    alignItems: 'center',
  },
  streamContainer: {
    flex: 1,
    // justifyContent: 'center',
    // alignItems: 'center',
  },
  fullStream: {
    width: '100%',
    height: '100%',
  },
  splitStream: {
    width: '50%',
    height: '100%',
  },
  text: {
    color: '#ffffff',
    fontSize: 20,
  },
  leave: {
    backgroundColor: 'red',
    paddingHorizontal: 50,
    paddingVertical: 10,
    borderRadius: 5,
    position: 'absolute',
    bottom: 20,
    alignSelf: 'center',
  },
});
