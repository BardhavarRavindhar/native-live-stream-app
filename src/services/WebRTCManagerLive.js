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

const mediaConstraints = {video: true, audio: true};

class WebRTCManagerLive {
  constructor(socketManager) {
    this.socketManager = socketManager;
    this.peerConnections = {};
    this.localStream = null;
  }

  async startLocalStream() {
    try {
      this.localStream = await mediaDevices.getUserMedia(mediaConstraints);
      return this.localStream;
    } catch (error) {
      console.error('Error getting local stream:', error);
    }
  }

  async createPeerConnectionCreator(myStream, userId) {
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
        socketManager.sendIceCandidate(userId, event.candidate);
      }
    };

    pc.oniceconnectionstatechange = () => {
      console.log('ICE Connection State sender:', pc.iceConnectionState);
    };

    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);
    socketManager.sendOffer(userId, offer);
    this.peerConnections[userId] = pc;
  }

  async createPeerConnectionJoinner(creatorId, offer, setRemoteStream) {
    const pc = new RTCPeerConnection(configuration);

    pc.onicecandidate = event => {
      if (event.candidate) {
        socketManager.sendIceCandidate(creatorId, event.candidate);
      }
    };

    pc.oniceconnectionstatechange = () => {
      console.log('ICE Connection State Reciver:', pc.iceConnectionState);
    };

    pc.ontrack = event => {
      if (event.streams && event.streams[0]) {
        setRemoteStream(event.streams[0]);
      }
    };

    try {
      await pc.setRemoteDescription(new RTCSessionDescription(offer));
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);

      socketManager.sendAnswer(creatorId, answer);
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

  async switchCamera(stream) {
    if (stream) {
      const videoTracks = stream?.getVideoTracks();
      videoTracks.forEach(track => {
        track._switchCamera();
      });
    }
  }

  cleanUp() {
    Object.values(this.peerConnections).forEach(pc => pc.close());
  }
}

const webRTCManagerLive = new WebRTCManagerLive(socketManager);

export default webRTCManagerLive;
