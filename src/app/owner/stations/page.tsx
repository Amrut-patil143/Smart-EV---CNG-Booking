"use client"

import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { 
  Plus, 
  MapPin, 
  Settings2, 
  Trash2, 
  Zap, 
  Fuel as FuelIcon, 
  Power,
  Edit3
} from 'lucide-react'
import { MOCK_STATIONS } from '@/app/lib/mock-data'
import { useState } from 'react'

export default function OwnerStationsPage() {
  const [stations] = useState(MOCK_STATIONS);

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold font-headline text-primary">My Stations</h1>
          <p className="text-muted-foreground">Manage your fueling network</p>
        </div>
        <Button className="rounded-full px-6">
          <Plus className="mr-2 h-4 w-4" />
          Add New Station
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {stations.map((station) => (
          <Card key={station.id} className="overflow-hidden border-none shadow-md group">
            <div className="h-40 bg-muted relative">
              <img 
                src={`https://picsum.photos/seed/${station.id}/800/600`} 
                alt={station.name}
                className="w-full h-full object-cover"
              />
              <div className="absolute top-2 right-2 flex gap-1">
                <Button size="icon" variant="secondary" className="h-8 w-8 rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-opacity">
                  <Edit3 className="h-4 w-4" />
                </Button>
                <Button size="icon" variant="destructive" className="h-8 w-8 rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-opacity">
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
            <CardHeader className="pb-2">
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="font-headline text-lg">{station.name}</CardTitle>
                  <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                    <MapPin className="h-3 w-3" /> {station.location}
                  </p>
                </div>
                <Badge variant={station.status === 'Active' ? 'default' : 'destructive'} className="rounded-full">
                  {station.status}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-accent/30 p-3 rounded-xl">
                  <p className="text-[10px] font-bold text-muted-foreground uppercase">Type</p>
                  <div className="flex items-center gap-1 mt-1">
                    {station.type === 'EV' ? <Zap className="h-4 w-4 text-primary" /> : <FuelIcon className="h-4 w-4 text-secondary" />}
                    <span className="font-bold">{station.type}</span>
                  </div>
                </div>
                <div className="bg-accent/30 p-3 rounded-xl">
                  <p className="text-[10px] font-bold text-muted-foreground uppercase">Capacity</p>
                  <p className="font-bold mt-1">{station.totalPoints} Units</p>
                </div>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-muted-foreground">Price/unit</span>
                <span className="font-bold text-primary">${station.price}</span>
              </div>
            </CardContent>
            <CardFooter className="bg-muted/20 border-t flex gap-2 p-3">
              <Button variant="outline" size="sm" className="flex-1 rounded-full text-xs">
                <Settings2 className="mr-2 h-3 w-3" />
                Config
              </Button>
              <Button variant={station.status === 'Active' ? 'ghost' : 'outline'} size="sm" className="flex-1 rounded-full text-xs">
                <Power className="mr-2 h-3 w-3" />
                {station.status === 'Active' ? 'Deactivate' : 'Activate'}
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  )
}