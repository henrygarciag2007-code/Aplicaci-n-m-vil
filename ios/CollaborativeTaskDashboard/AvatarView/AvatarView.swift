import UIKit

@objc class AvatarView: UIView {

    private let label = UILabel()

    private let colorPalette: [UIColor] = [
        UIColor(hex: "#7C6AF7"), UIColor(hex: "#FF4D6D"),
        UIColor(hex: "#00D4AA"), UIColor(hex: "#FFB830"),
        UIColor(hex: "#4CC9F0"), UIColor(hex: "#F77C6A"),
        UIColor(hex: "#6AF7C2"), UIColor(hex: "#F76ADB"),
        UIColor(hex: "#A8F76A"), UIColor(hex: "#6A8CF7"),
    ]

    @objc var name: String = "" { didSet { updateAvatar() } }

    override init(frame: CGRect) {
        super.init(frame: frame)
        setupView()
    }

    required init?(coder: NSCoder) {
        super.init(coder: coder)
        setupView()
    }

    private func setupView() {
        clipsToBounds = true
        label.textAlignment = .center
        label.textColor = .white
        addSubview(label)
    }

    override func layoutSubviews() {
        super.layoutSubviews()
        layer.cornerRadius = min(bounds.width, bounds.height) / 2
        label.frame = bounds
        label.font = UIFont.systemFont(
            ofSize: min(bounds.width, bounds.height) * 0.38,
            weight: .bold
        )
    }

    private func updateAvatar() {
        backgroundColor = generateColor(from: name)
        label.text = getInitials(from: name)
    }

    /// Algoritmo djb2 — DEBE ser idéntico al de TypeScript y Kotlin
    private func generateColor(from input: String) -> UIColor {
        var hash: Int = 0
        for scalar in input.unicodeScalars {
            hash = (hash &<< 5) &- hash &+ Int(scalar.value)
        }
        let index = abs(hash) % colorPalette.count
        return colorPalette[index]
    }

    private func getInitials(from input: String) -> String {
        let parts = input.trimmingCharacters(in: .whitespaces)
            .components(separatedBy: .whitespaces)
            .filter { !$0.isEmpty }
        guard !parts.isEmpty else { return "?" }
        if parts.count == 1 { return String(parts[0].prefix(1)).uppercased() }
        return (String(parts.first!.prefix(1)) + String(parts.last!.prefix(1))).uppercased()
    }
}

extension UIColor {
    convenience init(hex: String) {
        let s = hex.trimmingCharacters(in: .whitespacesAndNewlines).replacingOccurrences(of: "#", with: "")
        var rgb: UInt64 = 0
        Scanner(string: s).scanHexInt64(&rgb)
        self.init(
            red: CGFloat((rgb & 0xFF0000) >> 16) / 255.0,
            green: CGFloat((rgb & 0x00FF00) >> 8) / 255.0,
            blue: CGFloat(rgb & 0x0000FF) / 255.0,
            alpha: 1.0
        )
    }
}
