class SubnetGrouper {
  constructor() {
    this.subnets = new Map(); // Map<subnet, Set<socketId>>
  }

  getSubnet(ip) {
    if (!ip) return 'unknown';
    // Handle IPv4 mapped IPv6 addresses
    if (ip.includes('::ffff:')) {
      ip = ip.split('::ffff:')[1];
    }
    // IPv4: match first 3 octets
    const match = ip.match(/^(\d+\.\d+\.\d+)\.\d+$/);
    if (match) {
      return match[1] + '.x';
    }
    // If IPv6 or local, return as is (or basic grouping)
    if (ip === '::1' || ip === '127.0.0.1') {
      return 'local';
    }
    return ip;
  }

  joinSubnet(socketId, ip) {
    const subnet = this.getSubnet(ip);
    if (!this.subnets.has(subnet)) {
      this.subnets.set(subnet, new Set());
    }
    this.subnets.get(subnet).add(socketId);
    return subnet;
  }

  leaveSubnet(socketId, subnet) {
    if (this.subnets.has(subnet)) {
      const group = this.subnets.get(subnet);
      group.delete(socketId);
      if (group.size === 0) {
        this.subnets.delete(subnet);
      }
    }
  }

  getSubnetPeers(subnet) {
    if (this.subnets.has(subnet)) {
      return Array.from(this.subnets.get(subnet));
    }
    return [];
  }
}

module.exports = SubnetGrouper;
