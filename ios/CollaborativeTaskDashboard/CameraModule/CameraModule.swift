import Foundation
import UIKit
import AVFoundation

@objc(CameraModule)
class CameraModule: NSObject, UIImagePickerControllerDelegate, UINavigationControllerDelegate {

    private var resolve: RCTPromiseResolveBlock?
    private var reject: RCTPromiseRejectBlock?

    @objc func openCamera(
        _ resolve: @escaping RCTPromiseResolveBlock,
        rejecter reject: @escaping RCTPromiseRejectBlock
    ) {
        let status = AVCaptureDevice.authorizationStatus(for: .video)

        switch status {
        case .denied, .restricted:
            reject(
                "E_PERMISSION_DENIED",
                "Permiso de cámara denegado. Ve a Configuración > Privacidad para habilitarlo.",
                nil
            )
            return
        default:
            break
        }

        self.resolve = resolve
        self.reject = reject

        DispatchQueue.main.async {
            guard UIImagePickerController.isSourceTypeAvailable(.camera) else {
                reject("E_NO_CAMERA", "Cámara no disponible en este dispositivo", nil)
                return
            }

            let picker = UIImagePickerController()
            picker.sourceType = .camera
            picker.delegate = self
            picker.allowsEditing = false

            UIApplication.shared.windows.first?.rootViewController?.present(
                picker, animated: true
            )
        }
    }

    func imagePickerController(
        _ picker: UIImagePickerController,
        didFinishPickingMediaWithInfo info: [UIImagePickerController.InfoKey: Any]
    ) {
        picker.dismiss(animated: true)

        guard let image = info[.originalImage] as? UIImage,
              let imageData = image.jpegData(compressionQuality: 0.85)
        else {
            reject?("E_IMAGE_ERROR", "No se pudo procesar la imagen", nil)
            return
        }

        let fileName = "task_\(Int(Date().timeIntervalSince1970)).jpg"
        let docsDir = FileManager.default.urls(for: .documentDirectory, in: .userDomainMask)[0]
        let attachmentsDir = docsDir.appendingPathComponent("attachments")

        do {
            try FileManager.default.createDirectory(
                at: attachmentsDir, withIntermediateDirectories: true
            )
            let fileURL = attachmentsDir.appendingPathComponent(fileName)
            try imageData.write(to: fileURL)

            let result: [String: Any] = [
                "uri": fileURL.absoluteString,
                "fileName": fileName,
                "size": imageData.count,
                "width": image.size.width,
                "height": image.size.height
            ]
            resolve?(result)
        } catch {
            reject?(
                "E_SAVE_ERROR",
                "No se pudo guardar la foto: \(error.localizedDescription)",
                error
            )
        }

        resolve = nil
        reject = nil
    }

    func imagePickerControllerDidCancel(_ picker: UIImagePickerController) {
        picker.dismiss(animated: true)
        reject?("E_CANCELLED", "cancelled", nil)
        resolve = nil
        reject = nil
    }
}
