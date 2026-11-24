import Foundation
import CoreGraphics
import ImageIO
import UniformTypeIdentifiers

// Crop, nearest-neighbour scale, and place only; never paint or quantize art.
let root = URL(fileURLWithPath: FileManager.default.currentDirectoryPath)
let folder = root.appendingPathComponent("docs/codex-briefs/mer-fairy-art")
let data = try Data(contentsOf: folder.appendingPathComponent("prompts-scenery.json"))
let masters = (try JSONSerialization.jsonObject(with: data) as! [String: Any])["items"] as! [[String: Any]]
let records = masters.flatMap { $0["candidates"] as! [[String: Any]] }
func load(_ path: String) -> CGImage {
    let src = CGImageSourceCreateWithURL(URL(fileURLWithPath: path) as CFURL, nil)!
    return CGImageSourceCreateImageAtIndex(src, 0, nil)!
}
func context(_ w: Int, _ h: Int) -> CGContext {
    let ctx = CGContext(data: nil, width: w, height: h, bitsPerComponent: 8, bytesPerRow: w*4, space: CGColorSpaceCreateDeviceRGB(), bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)!
    ctx.interpolationQuality = .none
    return ctx
}
func stats(_ im: CGImage) -> (CGRect, Int, Int) {
    let c = context(im.width, im.height)
    c.draw(im, in: CGRect(x: 0, y: 0, width: im.width, height: im.height))
    let p = c.data!.assumingMemoryBound(to: UInt8.self)
    var x0=im.width, y0=im.height, x1=0, y1=0, partial=0, clear=0
    for y in 0..<im.height { for x in 0..<im.width {
        let a=p[(y*im.width+x)*4+3]
        if a == 0 { clear += 1 } else {
            x0=min(x0,x); y0=min(y0,y); x1=max(x1,x+1); y1=max(y1,y+1)
            if a < 255 { partial += 1 }
        }
    }}
    return (CGRect(x:x0,y:y0,width:x1-x0,height:y1-y0), partial, clear)
}
func write(_ im: CGImage, _ path: String) throws {
    let url=root.appendingPathComponent(path)
    // These six paths were created by this run; do not use this script on existing assets.
    try FileManager.default.createDirectory(at: url.deletingLastPathComponent(), withIntermediateDirectories: true)
    let d=CGImageDestinationCreateWithURL(url as CFURL, UTType.png.identifier as CFString, 1, nil)!
    CGImageDestinationAddImage(d, im, nil)
    precondition(CGImageDestinationFinalize(d))
}
let selected: Set<String> = ["merfolk-rock-b", "kelp-garden-c", "keepsake_merfolk", "keepsake_fairy-b", "items-sheet", "skills-sheet"]
for row in records {
    let id=row["id"] as! String, src=row["generatedFile"] as! String
    let im=load(src), s=stats(im)
    print("SOURCE \(id): \(im.width)x\(im.height), bbox \(s.0), partial alpha \(s.1), transparent \(s.2)")
    let archive="docs/codex-briefs/mer-fairy-art/\(id).png"
    if !FileManager.default.fileExists(atPath: root.appendingPathComponent(archive).path) { try FileManager.default.copyItem(atPath: src, toPath: root.appendingPathComponent(archive).path) }
    guard selected.contains(id) else { continue }
    let master=row["master"] as! String
    let sheet=id.contains("sheet")
    let w = id == "items-sheet" ? 1536 : 1024, h=1024
    let c=context(w,h)
    if sheet {
        let cols=id == "items-sheet" ? 3 : 2, rows=2
        let sw=im.width/cols, sh=im.height/rows
        for yy in 0..<rows { for xx in 0..<cols {
            let crop=im.cropping(to: CGRect(x:xx*sw,y:yy*sh,width:sw,height:sh))!
            let box=stats(crop).0
            let obj=crop.cropping(to:box)!
            let scale=min(400.0/Double(obj.width),400.0/Double(obj.height))
            let dw=Int(Double(obj.width)*scale), dh=Int(Double(obj.height)*scale)
            c.draw(obj,in:CGRect(x:xx*512+(512-dw)/2,y:(1-yy)*512+(512-dh)/2,width:dw,height:dh))
        }}
    } else {
        // Crop transparent scanner noise around the visible art, without altering pixels.
        let visual: CGRect
        switch id {
        case "merfolk-rock-b": visual=CGRect(x:155,y:165,width:1420,height:605)
        case "kelp-garden-c": visual=CGRect(x:55,y:470,width:1145,height:430)
        case "keepsake_merfolk": visual=CGRect(x:205,y:5,width:820,height:1245)
        case "keepsake_fairy-b": visual=CGRect(x:210,y:80,width:840,height:1125)
        default: visual=s.0
        }
        let obj=im.cropping(to:visual)!
        let scale=min(896.0/Double(obj.width),896.0/Double(obj.height))
        let dw=Int(Double(obj.width)*scale), dh=Int(Double(obj.height)*scale)
        c.draw(obj,in:CGRect(x:(w-dw)/2,y:(h-dh)/2,width:dw,height:dh))
    }
    let out=c.makeImage()!
    try write(out, master)
    let final=stats(out)
    print("MASTER \(master): \(w)x\(h), bbox \(final.0), partial alpha \(final.1), transparent \(final.2)")
}
