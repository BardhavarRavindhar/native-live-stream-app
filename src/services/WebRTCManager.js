import {
  mediaDevices,
  RTCIceCandidate,
  RTCPeerConnection,
  RTCSessionDescription,
} from 'react-native-webrtc';
import socketManager from './SocketManager';

const configuration = {
  iceServers: [
    {
      urls: [
        'stun:stun.l.google.com:19302',
        'stun:global.stun.twilio.com:3478',
      ],
    },
  ],
};

class WebRTCManager {
  constructor(socketManager) {
    this.socketManager = socketManager;
    this.peerConnections = {};
    this.localStream = null;
    this.onAddStream = null;
  }

  async startLocalStream(video, audio) {
    try {
      this.localStream = await mediaDevices.getUserMedia({
        video,
        audio,
      });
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
  ) {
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
        socketManager.onSendIceCandidate(event.candidate, joinnerId);
      }
    };

    pc.oniceconnectionstatechange = () => {
      console.log('ICE Connection State sender:', pc.iceConnectionState);
    };

    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);
    socketManager.onSendOffer(offer, joinnerId, senderId, senderSeatNumber);
    this.peerConnections[joinnerId] = pc;
  }

  async createPeerConnectionJoinner(
    creatorId,
    offer,
    senderSeatNumber,
    senderId,
    setRemoteStreams,
  ) {
    const pc = new RTCPeerConnection(configuration);

    pc.onicecandidate = event => {
      if (event.candidate) {
        socketManager.onSendIceCandidate(event.candidate, creatorId);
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

      socketManager.onSendAnswer(answer, creatorId);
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
