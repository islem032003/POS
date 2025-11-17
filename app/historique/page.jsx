'use client';
import { useState, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '../components/ui/table';
import { Input } from '../components/ui/input';
import { Button } from '../components/ui/button';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '../components/ui/select';
import { Calendar } from '../components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '../components/ui/popover';
import { CalendarIcon, Search, RefreshCw } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { cn } from '@/lib/utils';

// Fonction de filtrage côté client
const filterActions = (data, filterType) => {
  if (!filterType || filterType === 'all') return data;

  const filterGroups = {
    ajout: ['ajout', 'add', 'insert'],
    suppression: ['suppression', 'delete', 'remove'],
    modification: ['modification', 'update', 'edit'],
    creation: ['creation', 'create', 'initialize']
  };

  return data.filter(item => 
    filterGroups[filterType].some(term => 
      item.action_type.toLowerCase().includes(term)
    )
  );
};

export default function HistoriquePage() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState({ from: null, to: null });
  const searchParams = useSearchParams();
  const router = useRouter();

  const actionTypes = [
    { value: 'all', label: 'Toutes les actions' },
    { value: 'ajout', label: 'Ajouts' },
    { value: 'suppression', label: 'Suppressions' },
    { value: 'modification', label: 'Modifications' },
    { value: 'creation', label: 'Créations' }
  ];

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const params = new URLSearchParams();
        
        // Filtres date
        if (dateRange.from) params.set('start', dateRange.from.toISOString());
        if (dateRange.to) params.set('end', dateRange.to.toISOString());
        
        // Filtre recherche
        if (searchParams.get('search')) {
          params.set('search', searchParams.get('search'));
        }

        const res = await fetch(`/api/historique?${params.toString()}`);
        const json = await res.json();
        setData(json);
      } catch (error) {
        console.error('Erreur:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [searchParams, dateRange]);

  const handleFilter = (name, value) => {
    const params = new URLSearchParams(searchParams);
    if (value && value !== 'all') {
      params.set(name, value);
    } else {
      params.delete(name);
    }
    router.push(`/historique?${params.toString()}`);
  };

  const resetFilters = () => {
    setDateRange({ from: null, to: null });
    router.push('/historique');
  };

  // Applique les filtres
  const filteredData = filterActions(data, searchParams.get('type'));

  // Couleur selon le type d'action
  const getActionColor = (actionType) => {
    if (actionType.includes('ajout') || actionType.includes('add')) 
      return 'bg-green-100 text-green-800';
    if (actionType.includes('suppression') || actionType.includes('delete')) 
      return 'bg-red-100 text-red-800';
    if (actionType.includes('modification') || actionType.includes('update')) 
      return 'bg-yellow-100 text-yellow-800';
    if (actionType.includes('creation') || actionType.includes('create')) 
      return 'bg-blue-100 text-blue-800';
    return 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="container mx-auto px-4 py-8 ml-60 pl-10 pr-5">
      <div className="flex flex-col space-y-6">
        {/* En-tête */}
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">Historique des activités</h1>
          <Button onClick={resetFilters} variant="outline">
            <RefreshCw className="mr-2 h-4 w-4" />
            Réinitialiser
          </Button>
        </div>

        {/* Filtres */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 bg-gray-50 p-4 rounded-lg">
          {/* Filtre type */}
          <Select
            value={searchParams.get('type') || 'all'}
            onValueChange={(value) => handleFilter('type', value)}
          >
            <SelectTrigger className="bg-white">
              <SelectValue placeholder="Type d'action" />
            </SelectTrigger>
            <SelectContent className="bg-white">
              {actionTypes.map((type) => (
                <SelectItem key={type.value} value={type.value}>
                  {type.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Filtre date début */}
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className={cn(
                  "justify-start text-left bg-white",
                  !dateRange.from && "text-gray-400"
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {dateRange.from ? format(dateRange.from, 'PPP', { locale: fr }) : 'Date début'}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0 bg-white">
              <Calendar
                mode="single"
                selected={dateRange.from}
                onSelect={(date) => setDateRange({...dateRange, from: date})}
                initialFocus
                locale={fr}
              />
            </PopoverContent>
          </Popover>

          {/* Filtre date fin */}
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className={cn(
                  "justify-start text-left bg-white",
                  !dateRange.to && "text-gray-400"
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {dateRange.to ? format(dateRange.to, 'PPP', { locale: fr }) : 'Date fin'}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0 bg-white">
              <Calendar
                mode="single"
                selected={dateRange.to}
                onSelect={(date) => setDateRange({...dateRange, to: date})}
                initialFocus
                locale={fr}
              />
            </PopoverContent>
          </Popover>

          {/* Recherche */}
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Rechercher..."
              className="pl-10 bg-white"
              value={searchParams.get('search') || ''}
              onChange={(e) => handleFilter('search', e.target.value)}
            />
          </div>
        </div>

        {/* Tableau */}
        <div className="rounded-lg border bg-white shadow-sm">
          <Table>
            <TableHeader className="bg-gray-50">
              <TableRow>
                <TableHead>Date/Heure</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Action</TableHead>
                <TableHead>Détails</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-8">
                    <RefreshCw className="mx-auto h-8 w-8 animate-spin" />
                    <p>Chargement...</p>
                  </TableCell>
                </TableRow>
              ) : filteredData.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-8">
                    Aucun résultat trouvé
                  </TableCell>
                </TableRow>
              ) : (
                filteredData.map((item) => (
                  <TableRow key={item.id} className="hover:bg-gray-50">
                    <TableCell className="whitespace-nowrap">
                      {format(new Date(item.timestamp), 'PPpp', { locale: fr })}
                    </TableCell>
                    <TableCell>
                      <span className={`px-2 py-1 rounded-full text-xs ${getActionColor(item.action_type)}`}>
                        {item.action_type}
                      </span>
                    </TableCell>
                    <TableCell>{item.table_affected}</TableCell>
                    <TableCell className="max-w-xs">{item.description}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}