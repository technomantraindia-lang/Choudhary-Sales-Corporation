import React from 'react'
import { EnquiryBandView } from '@/components/EnquiryBandView'
import { data } from './data'

export const EnquiryBand = () => <EnquiryBandView s={data().settings} />
