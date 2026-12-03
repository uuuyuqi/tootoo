// Real WebKit computed-style check against the release stylesheet.
import AppKit
import WebKit

@MainActor
final class QuotaPinCheck: NSObject, NSApplicationDelegate, WKNavigationDelegate {
    let html: String
    let view = WKWebView(frame: NSRect(x: 0, y: 0, width: 452, height: 280))
    let window = NSWindow(contentRect: NSRect(x: 100, y: 100, width: 452, height: 280),
                          styleMask: [.titled, .closable], backing: .buffered, defer: false)

    init(uiPath: String) throws {
        let content = try String(contentsOfFile: uiPath, encoding: .utf8)
        let css = content.components(separatedBy: "<style>").dropFirst().compactMap { block in
            block.range(of: "</style>").map { end in String(block[..<end.lowerBound]) }
        }.joined(separator: "\n")
        self.html = """
        <meta charset="utf-8"><style>\(css)</style>
        <body class="popover-mode">
          <button id="other">other</button>
          <div class="quota-batt-pools"><div class="quota-batt-pool">
            <div class="quota-batt-window">
              <span>周</span><span>test</span><strong>64%</strong>
              <span class="quota-batt-reveal">
                <span class="quota-batt-meta">4天22h</span>
                <button class="quota-batt-pin" aria-pressed="true" aria-label="钉选">✦</button>
              </span>
            </div>
          </div></div>
        </body>
        """
    }

    func applicationDidFinishLaunching(_ notification: Notification) {
        window.contentView = view
        window.makeKeyAndOrderFront(nil)
        NSApp.activate(ignoringOtherApps: true)
        window.makeFirstResponder(view)
        view.navigationDelegate = self
        view.loadHTMLString(html, baseURL: nil)
        DispatchQueue.main.asyncAfter(deadline: .now() + 15) {
            print("Quota pin check timed out")
            exit(1)
        }
    }

    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        webView.callAsyncJavaScript("""
          const timer = document.querySelector('.quota-batt-meta');
          const pin = document.querySelector('.quota-batt-pin');
          const visible = () => getComputedStyle(timer).visibility === 'visible';
          const enabled = () => getComputedStyle(pin).opacity === '1' &&
            getComputedStyle(pin).pointerEvents === 'auto';
          const off = () => getComputedStyle(pin).opacity === '0' &&
            getComputedStyle(pin).pointerEvents === 'none';
          if (window.innerWidth !== 452 || !visible() || !off()) return 'idle';
          pin.focus();
          await new Promise(resolve => setTimeout(resolve, 80));
          if (document.activeElement !== pin || visible() || !enabled())
            return 'focus: ' + [document.activeElement?.tagName, pin.matches(':focus'),
              pin.closest('.quota-batt-window').matches(':focus-within'),
              getComputedStyle(timer).visibility, getComputedStyle(pin).opacity,
              getComputedStyle(pin).pointerEvents].join(',');
          document.getElementById('other').focus();
          await new Promise(resolve => setTimeout(resolve, 80));
          if (!visible() || !off()) return 'blur';
          return 'pass';
        """, arguments: [:], in: nil, in: .page) { result in
            guard case .success(let value) = result, value as? String == "pass" else {
                print("Quota pin visibility check failed: \(result)")
                exit(1)
            }
            print("PASS: pinned battery countdown and focused pin never share visibility at 452pt.")
            exit(0)
        }
    }
}

@main
@MainActor
struct Main {
    static func main() throws {
        let check = try QuotaPinCheck(uiPath: CommandLine.arguments[1])
        let app = NSApplication.shared
        app.delegate = check
        withExtendedLifetime(check) { app.run() }
    }
}
