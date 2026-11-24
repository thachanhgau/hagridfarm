import Foundation
import CoreGraphics
import ImageIO
for path in CommandLine.arguments.dropFirst() {
 let source=CGImageSourceCreateWithURL(URL(fileURLWithPath:path) as CFURL,nil)!
 let im=CGImageSourceCreateImageAtIndex(source,0,nil)!
 let c=CGContext(data:nil,width:im.width,height:im.height,bitsPerComponent:8,bytesPerRow:im.width*4,space:CGColorSpaceCreateDeviceRGB(),bitmapInfo:CGImageAlphaInfo.premultipliedLast.rawValue)!
 c.draw(im,in:CGRect(x:0,y:0,width:im.width,height:im.height))
 let p=c.data!.assumingMemoryBound(to:UInt8.self)
 var hist=[Int](repeating:0,count:256)
 for i in 0..<(im.width*im.height) { hist[Int(p[i*4+3])] += 1 }
 print(path, "alpha histogram:", hist.enumerated().filter{$0.element>0}.map{"\($0.offset):\($0.element)"}.joined(separator:","))
}
