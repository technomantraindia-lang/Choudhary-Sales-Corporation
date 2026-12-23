import { getSettings } from '@/lib/data'
import { EnquiryBandView } from './EnquiryBandView'

export async function EnquiryBand() {
  return <EnquiryBandView s={await getSettings()} />
}
