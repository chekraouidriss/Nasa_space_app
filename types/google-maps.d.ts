declare global {
  interface Window {
    google: typeof google
  }
}

declare namespace google {
  namespace maps {
    class Map {
      constructor(mapDiv: HTMLElement, opts?: MapOptions)
      overlayMapTypes: MVCArray<MapType>
    }

    interface MapOptions {
      center?: LatLng | LatLngLiteral
      zoom?: number
      mapTypeId?: string
      styles?: MapTypeStyle[]
    }

    interface LatLngLiteral {
      lat: number
      lng: number
    }

    class LatLng {
      constructor(lat: number, lng: number)
    }

    class Size {
      constructor(width: number, height: number)
    }

    class ImageMapType {
      constructor(opts: ImageMapTypeOptions)
    }

    interface ImageMapTypeOptions {
      getTileUrl: (coord: Point, zoom: number) => string
      tileSize: Size
      opacity?: number
      name?: string
    }

    interface Point {
      x: number
      y: number
    }

    type MapType = {}

    class MVCArray<T> {
      push(elem: T): void
    }

    interface MapTypeStyle {
      featureType?: string
      elementType?: string
      stylers?: Array<{ [key: string]: string }>
    }
  }
}

export {}
