package com.jamrack

import android.media.MediaRecorder
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import org.webrtc.MediaStream
import org.webrtc.MediaStreamTrack
import org.webrtc.VideoTrack
import okio.IOException
import android.view.Surface



class VideoRecordingModule internal constructor(context: ReactApplicationContext?) :
    ReactContextBaseJavaModule(context) {
    private var recorder: MediaRecorder? = null
    private var localStream: MediaStream?=null

    override fun getName(): String {
        return "VideoRecorder"
    }

    fun setLocalStream(stream: MediaStream){
        localStream=stream
    }

    @ReactMethod
    fun startRecording(filePath: String?, promise: Promise) {
        recorder=MediaRecorder()
        try {
            recorder = MediaRecorder().apply {
                setAudioSource(MediaRecorder.AudioSource.MIC)
                setVideoSource(MediaRecorder.VideoSource.SURFACE)
                setOutputFormat(MediaRecorder.OutputFormat.MPEG_4)
                setAudioEncoder(MediaRecorder.AudioEncoder.AAC)
                setVideoEncoder(MediaRecorder.VideoEncoder.H264)
                setOutputFile(filePath)
                val videoTrack=localStream?.videoTracks?.get(0)
                setPreviewDisplay(surface)
                prepare()
                start()
            }
            promise.resolve("Recording Started!! : ${filePath}")
        } catch (e: IOException) {
            promise.reject("Failed to start recording: ${e.message}")
        } catch (e: IllegalStateException) {
            promise.reject("Failed to start recording: ${e.message}")
        }
    }

    @ReactMethod
    fun stopRecording(promise: Promise) {
        try {
            recorder?.apply {
                stop()
                reset()
                release()
            }
            recorder = null
            promise.resolve("Recording Stop!!")
        } catch (e: IllegalStateException) {
            promise.reject("Failed to stop recording: ${e.message}")
        }
    }
      
}
