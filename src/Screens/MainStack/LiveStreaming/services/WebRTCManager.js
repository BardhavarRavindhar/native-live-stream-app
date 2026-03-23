import {
  mediaDevices,
  RTCIceCandidate,
  RTCPeerConnection,
  RTCSessionDescription,
} from 'react-native-webrtc';
import socketManager from './SocketManager';
import InCallManager from 'react-native-incall-manager';
import {Platform} from 'react-native';

const configuration = {
  iceServers: [
    {
      urls: 'stun:stun.relay.metered.ca:80',
    },
    {
      urls: 'turn:global.relay.metered.ca:80',
      username: 'e84ad577c9836ae72e23dc2b',
      credential: 'B1K3fxw/DsSUgLj+',
    },
    {
      urls: 'turn:global.relay.metered.ca:80?transport=tcp',
      username: 'e84ad577c9836ae72e23dc2b',
      credential: 'B1K3fxw/DsSUgLj+',
    },
    {
      urls: 'turn:global.relay.metered.ca:443',
      username: 'e84ad577c9836ae72e23dc2b',
      credential: 'B1K3fxw/DsSUgLj+',
    },
    {
      urls: 'turns:global.relay.metered.ca:443?transport=tcp',
      username: 'e84ad577c9836ae72e23dc2b',
      credential: 'B1K3fxw/DsSUgLj+',
    },
  ],
};

// export const fetchIceServers = async () => {
//   try {
//     const response = await fetch(
//       'https://jamrack.metered.live/api/v1/turn/credentials?apiKey=35d4649747f91c2c9f408c986a2dc82d45e0',
//       {
//         method: 'GET',
//       },
//     );
//     const result = await response.json();
//     return result;
//   } catch (error) {
//     console.error('Error fetching ICE Servers:', error);
//   }
// };

let sessionConstraints = {
  mandatory: {
    OfferToReceiveAudio: true,
    OfferToReceiveVideo: true,
    VoiceActivityDetection: true,
  },
};

class WebRTCManager {
  constructor(socketManager) {
    this.socketManager = socketManager;
    this.peerConnections = {};
    this.localStream = null;
    this.onAddStream = null;
  }

  async configurationAudioSettings() {
    if (Platform.OS === 'ios') {
      await mediaDevices.setAudioSessionConfiguration({
        category: 'PlayAndRecord',
        mode: 'VideoChat',
        active: true,
      });
    } else if (Platform.OS === 'android') {
      await mediaDevices.setAudioMode('communication');
    }
  }

  async startLocalStream(video, audio) {
    try {
      // this.configurationAudioSettings();

      const audioConstraints = {
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: false,
      };
      this.localStream = await mediaDevices.getUserMedia({
        video,
        audio: audioConstraints,
      });

      InCallManager.start({media: 'video', auto: true});

      InCallManager.setForceSpeakerphoneOn(true);

      return this.localStream;
    } catch (error) {
      console.error('Error getting local stream:', error);
    }
  }

  async toggleVideo(isVideo, stream) {
    if (stream) {
      const videoTracks = stream?.getVideoTracks();
      videoTracks.forEach(track => (track.enabled = isVideo));
    }
  }

  async toggleAudio(isAudio, stream) {
    if (stream) {
      const audioTracks = stream?.getAudioTracks();
      audioTracks.forEach(track => (track.enabled = isAudio));
    }
  }

  async switchCamera(stream) {
    if (stream) {
      const videoTracks = stream?.getVideoTracks();
      videoTracks.forEach(track => {
        track._switchCamera();
      });
    }
  }

  async createPeerConnectionSender(
    myStream,
    joinnerId,
    senderId,
    senderSeatNumber,
    subRoom,
    liveRoom,
  ) {
    // const result = await fetchIceServers();

    // const configuration = {
    //   iceServers: [
    //     {
    //       urls: result,
    //     },
    //   ],
    // };

    const pc = new RTCPeerConnection(configuration);

    if (myStream && myStream.getTracks().length > 0) {
      myStream.getTracks().forEach(track => {
        pc.addTrack(track, myStream);
      });
    } else {
      console.log('No valid tracks in the local stream.');
    }

    pc.onicecandidate = event => {
      if (event.candidate) {
        socketManager.onSendIceCandidate(
          event.candidate,
          joinnerId,
          subRoom,
          liveRoom,
        );
      }
    };

    pc.oniceconnectionstatechange = () => {
      console.log('ICE Connection State sender:', pc.iceConnectionState);
    };

    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);
    socketManager.onSendOffer(
      offer,
      joinnerId,
      senderId,
      senderSeatNumber,
      subRoom,
      liveRoom,
    );
    this.peerConnections[joinnerId] = pc;
  }

  async createPeerConnectionJoinner(
    creatorId,
    offer,
    senderSeatNumber,
    senderId,
    setRemoteStreams,
    liveRoom,
    subRoom,
  ) {
    // const result = await fetchIceServers();

    // const configuration = {
    //   iceServers: [
    //     {
    //       urls: result,
    //     },
    //   ],
    // };

    const pc = new RTCPeerConnection(configuration);

    pc.onicecandidate = event => {
      if (event.candidate) {
        socketManager.onSendIceCandidate(
          event.candidate,
          creatorId,
          subRoom,
          liveRoom,
        );
      }
    };

    pc.oniceconnectionstatechange = () => {
      console.log('ICE Connection State Reciver:', pc.iceConnectionState);
    };

    pc.ontrack = event => {
      if (event.streams && event.streams[0]) {
        const newStreamInfo = {
          stream: event.streams[0],
          seatNumber: senderSeatNumber,
          senderId: senderId,
        };

        setRemoteStreams(prevStreams => {
          const streamExists = prevStreams.some(
            streamInfo => streamInfo.senderId === newStreamInfo.senderId,
          );
          if (!streamExists) {
            return [...prevStreams, newStreamInfo];
          }
          return prevStreams;
        });
      }
    };

    try {
      await pc.setRemoteDescription(new RTCSessionDescription(offer));
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);

      socketManager.onSendAnswer(answer, creatorId, liveRoom, subRoom);
      this.peerConnections[creatorId] = pc;
    } catch (error) {
      console.error('Error setting remote description:', error);
    }
  }

  async createPeerConnectionSenderForPast(
    myStream,
    joinnerId,
    senderId,
    senderSeatNumber,
    subRoom,
    liveRoom,
  ) {
    // const result = await fetchIceServers();

    // const configuration = {
    //   iceServers: [
    //     {
    //       urls: result,
    //     },
    //   ],
    // };

    const pc = new RTCPeerConnection(configuration);

    if (myStream && myStream.getTracks().length > 0) {
      myStream.getTracks().forEach(track => {
        pc.addTrack(track, myStream);
      });
    } else {
      console.log('No valid tracks in the local stream.');
    }

    pc.onicecandidate = event => {
      if (event.candidate) {
        socketManager.onPastSendIceCandidate(
          event.candidate,
          joinnerId,
          subRoom,
          liveRoom,
        );
      }
    };

    pc.oniceconnectionstatechange = () => {
      console.log('ICE Connection State sender:', pc.iceConnectionState);
    };

    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);
    socketManager.onPastSendOffer(
      offer,
      joinnerId,
      senderId,
      senderSeatNumber,
      subRoom,
      liveRoom,
    );
    this.peerConnections[joinnerId] = pc;
  }

  async createPeerConnectionJoinnerForPast(
    creatorId,
    offer,
    senderSeatNumber,
    senderId,
    setRemoteStreams,
    liveRoom,
    subRoom,
  ) {
    // const result = await fetchIceServers();

    // const configuration = {
    //   iceServers: [
    //     {
    //       urls: result,
    //     },
    //   ],
    // };

    const pc = new RTCPeerConnection(configuration);

    pc.onicecandidate = event => {
      if (event.candidate) {
        socketManager.onPastSendIceCandidate(
          event.candidate,
          creatorId,
          subRoom,
          liveRoom,
        );
      }
    };

    pc.oniceconnectionstatechange = () => {
      console.log('ICE Connection State Reciver:', pc.iceConnectionState);
    };

    pc.ontrack = event => {
      if (event.streams && event.streams[0]) {
        const newStreamInfo = {
          stream: event.streams[0],
          seatNumber: senderSeatNumber,
          senderId: senderId,
        };

        setRemoteStreams(prevStreams => {
          const streamExists = prevStreams.some(
            streamInfo => streamInfo.senderId === newStreamInfo.senderId,
          );
          if (!streamExists) {
            return [...prevStreams, newStreamInfo];
          }
          return prevStreams;
        });
      }
    };

    try {
      await pc.setRemoteDescription(new RTCSessionDescription(offer));
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);

      socketManager.onPastSendAnswer(answer, creatorId, liveRoom, subRoom);
      this.peerConnections[creatorId] = pc;
    } catch (error) {
      console.error('Error setting remote description:', error);
    }
  }

  async handleSingalingData(data) {
    const {type, userId, answer, candidate} = data;

    switch (type) {
      case 'answer':
        if (this.peerConnections[userId]) {
          const pc = this.peerConnections[userId];
          if (pc) {
            await pc.setRemoteDescription(new RTCSessionDescription(answer));
          }
        }
        break;

      case 'icecandidate':
        const iceCandidate = new RTCIceCandidate(candidate);
        if (this.peerConnections[userId]) {
          const pc = this.peerConnections[userId];
          pc.addIceCandidate(iceCandidate);
        }
        break;

      default:
        break;
    }
  }

  async stopRemoteStreamTrack(stream) {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
    }
  }

  async cleanUp(stream, userId) {
    if (stream) {
      stream.getTracks().forEach(track => {
        track.stop();
      });
      stream = null;
    }
    if (this.localStream) {
      this.localStream.getTracks().forEach(track => {
        track.stop();
      });
      this.localStream = null;
    }
    // this.closeAllConnections();
    // InCallManager.stop();
    await this.userDisconnectOnPressBack(userId);
  }

  async userDisconnectOnPressBack(userId) {
    console.log('browserId', userId);

    if (userId && this.peerConnections[userId]) {
      this.peerConnections[userId].close();
      delete this.peerConnections[userId];
    } else {
      console.log('NOT FOUND !!');
    }
  }

  closeAllConnections() {
    Object.keys(this.peerConnections).forEach(id => {
      if (this.peerConnections[id]) {
        this.peerConnections[id].getSenders().forEach(sender => {
          if (sender.track) {
            sender.track.stop();
          }
        });
        this.peerConnections[id].ontrack = null;
        this.peerConnections[id].onicecandidate = null;
        this.peerConnections[id].oniceconnectionstatechange = null;
        this.peerConnections[id].onremovetrack = null;
        this.peerConnections[id].onsignalingstatechange = null;
        this.peerConnections[id].close();
        delete this.peerConnections[id];
      }
    });
    this.peerConnections = {};
  }

  // removePeerConnection(socketId) {
  //   const pc = this.peerConnections[socketId];
  //   if (pc) {
  //     pc.pc.close();
  //     delete this.peerConnections[socketId];
  //   }
  // }

  // cleanup() {
  //   Object.values(this.peerConnections).forEach(({pc}) => pc.close());
  //   this.localStream.getTracks().forEach(track => track.stop());
  //   this.peerConnections = {};
  // }
}

const webRTCManager = new WebRTCManager(socketManager);

export default webRTCManager;
