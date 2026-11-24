import Foundation
import CoreGraphics
import ImageIO
import UniformTypeIdentifiers

// Archive generated candidates, then nearest-neighbour scale/place selected masters only.
let fm = FileManager.default
let folder = "docs/codex-briefs/mer-fairy-art/"
let data = try Data(contentsOf: URL(fileURLWithPath: folder + "prompts-03.json"))
let rows = (try JSONSerialization.jsonObject(with: data) as! [String:Any])["items"] as! [[String:Any]]
for row in rows {
 let id = row["id"] as! String
 let path = row["generatedFile"] as! String
 let archive = folder + id + ".png"
 precondition(!fm.fileExists(atPath: archive), "Refuse overwrite")
 try fm.copyItem(atPath: path, toPath: archive)
 let src = CGImageSourceCreateWithURL(URL(fileURLWithPath:path) as CFURL,nil)!
 let im = CGImageSourceCreateImageAtIndex(src,0,nil)!
 print("SOURCE \(id): \(im.width)x\(im.height)")
 guard id == "merfolk_feed-v2-b" || id == "kelp-garden-v2-a-repaired" else { continue }
 let target = row["master"] as! String
 precondition(!fm.fileExists(atPath:target), "Refuse overwrite")
 let ctx = CGContext(data:nil,width:1024,height:1024,bitsPerComponent:8,bytesPerRow:4096,space:CGColorSpaceCreateDeviceRGB(),bitmapInfo:CGImageAlphaInfo.premultipliedLast.rawValue)!
 ctx.interpolationQuality = .none
 let scale = min(1024.0/Double(im.width),1024.0/Double(im.height))
 let w = Int(Double(im.width)*scale), h = Int(Double(im.height)*scale)
 ctx.draw(im,in:CGRect(x:(1024-w)/2,y:(1024-h)/2,width:w,height:h))
 let out = ctx.makeImage()!
 let dest = CGImageDestinationCreateWithURL(URL(fileURLWithPath:target) as CFURL,UTType.png.identifier as CFString,1,nil)!
 CGImageDestinationAddImage(dest,out,nil)
 precondition(CGImageDestinationFinalize(dest))
 let p = ctx.data!.assumingMemoryBound(to:UInt8.self)
 var clear=0, partial=0, opaque=0, minX=1024, minY=1024, maxX=0, maxY=0
 for y in 0..<1024 { for x in 0..<1024 {
  let a=p[(y*1024+x)*4+3]
  if a == 0 { clear += 1 } else if a == 255 { opaque += 1 } else { partial += 1 }
  if a >= 128 { minX=min(minX,x); minY=min(minY,y); maxX=max(maxX,x); maxY=max(maxY,y) }
 }}
 print("MASTER \(target): 1024x1024; alpha clear=\(clear) partial=\(partial) opaque=\(opaque); visible bounds >=128: \(minX),\(minY)..\(maxX),\(maxY)")
}
