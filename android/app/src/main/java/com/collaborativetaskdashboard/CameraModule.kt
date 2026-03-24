package com.collaborativetaskdashboard

import android.app.Activity
import android.content.Intent
import android.graphics.BitmapFactory
import android.net.Uri
import android.os.Environment
import android.provider.MediaStore
import androidx.core.content.FileProvider
import com.facebook.react.bridge.*
import java.io.File
import java.text.SimpleDateFormat
import java.util.*

class CameraModule(private val reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext), ActivityEventListener {

  private var pendingPromise: Promise? = null
  private var photoFile: File? = null

  init {
    reactContext.addActivityEventListener(this)
  }

  override fun getName(): String = "CameraModule"

  @ReactMethod
  fun openCamera(promise: Promise) {
    val activity = currentActivity
    if (activity == null) {
      promise.reject("NO_ACTIVITY", "No hay actividad disponible")
      return
    }
    try {
      val timeStamp = SimpleDateFormat("yyyyMMdd_HHmmss", Locale.getDefault()).format(Date())
      val storageDir = File(reactContext.filesDir, "Pictures").also { it.mkdirs() }
      val createdFile = File.createTempFile("TASK_${timeStamp}_", ".jpg", storageDir)
      photoFile = createdFile
      pendingPromise = promise

      val photoUri: Uri = FileProvider.getUriForFile(
        reactContext,
        "${reactContext.packageName}.fileprovider",
        createdFile
      )
      val intent = Intent(MediaStore.ACTION_IMAGE_CAPTURE).apply {
        putExtra(MediaStore.EXTRA_OUTPUT, photoUri)
        addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION)
      }
      activity.startActivityForResult(intent, REQUEST_CODE)
    } catch (e: Exception) {
      promise.reject("CAMERA_ERROR", e.message)
    }
  }

  override fun onActivityResult(activity: Activity, requestCode: Int, resultCode: Int, data: Intent?) {
    if (requestCode != REQUEST_CODE) return
    val promise = pendingPromise ?: return
    val currentFile = photoFile
    if (resultCode == Activity.RESULT_OK && currentFile != null && currentFile.exists()) {
      val options = BitmapFactory.Options().apply { inJustDecodeBounds = true }
      BitmapFactory.decodeFile(currentFile.absolutePath, options)
      val result = Arguments.createMap().apply {
        putString("uri", "file://${currentFile.absolutePath}")
        putString("fileName", currentFile.name)
        putInt("width", options.outWidth)
        putInt("height", options.outHeight)
        putDouble("size", currentFile.length().toDouble())
      }
      promise.resolve(result)
    } else {
      promise.resolve(null)
    }
    pendingPromise = null
    photoFile = null
  }

  override fun onNewIntent(intent: Intent?) {}

  companion object {
    private const val REQUEST_CODE = 9001
  }
}